export interface TouchBinding<Action extends string> {
  action: Action;
  button: HTMLButtonElement;
  mode?: "hold" | "click";
}

const RELEASE_EVENTS = ["pointerup", "pointercancel", "lostpointercapture"] as const;

export class TouchControls<Action extends string> {
  private readonly pointers = new Map<number, TouchBinding<Action>>();
  private readonly presses = new Set<Action>();
  private readonly listeners = new AbortController();

  constructor(bindings: readonly TouchBinding<Action>[]) {
    const options = { signal: this.listeners.signal };

    for (const binding of bindings) {
      const { action, button, mode } = binding;
      button.addEventListener("click", (event) => {
        if (mode === "click" || event.detail === 0) {
          this.presses.add(action);
        }
      }, options);

      if (mode === "click") {
        continue;
      }

      button.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) {
          return;
        }

        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this.pointers.set(event.pointerId, binding);
        this.presses.add(action);
        button.setAttribute("data-held", "");
      }, options);

      for (const type of RELEASE_EVENTS) {
        button.addEventListener(type, (event) => this.release(event.pointerId), options);
      }
    }

    window.addEventListener("blur", () => this.clear(), options);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.clear();
      }
    }, options);
  }

  isDown(action: Action): boolean {
    for (const binding of this.pointers.values()) {
      if (binding.action === action) {
        return true;
      }
    }
    return false;
  }

  consumePress(action: Action): boolean {
    return this.presses.delete(action);
  }

  clear(): void {
    for (const pointerId of this.pointers.keys()) {
      this.release(pointerId);
    }
    this.presses.clear();
  }

  destroy(): void {
    this.listeners.abort();
    this.clear();
  }

  private release(pointerId: number): void {
    const binding = this.pointers.get(pointerId);
    if (!binding) {
      return;
    }

    this.pointers.delete(pointerId);
    const { button } = binding;
    if (button.hasPointerCapture(pointerId)) {
      button.releasePointerCapture(pointerId);
    }

    for (const held of this.pointers.values()) {
      if (held.button === button) {
        return;
      }
    }
    button.removeAttribute("data-held");
  }
}
