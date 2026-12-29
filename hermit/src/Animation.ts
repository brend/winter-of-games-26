export class Animation {
  private elapsed = 0;

  constructor(
    private updateCallback: ((animation: Animation) => void) | undefined,
    private completionCallback: (() => void) | undefined = undefined,
    private readonly duration: number = 0.5,
  ) {
    if (duration <= 0) {
      throw new Error("duration must be a positive number");
    }
  }

  update(dt: number): void {
    if (this.isFinished) {
      return;
    }

    this.elapsed += dt;
    this.executeUpdateCallback();

    if (this.isFinished) {
      this.executeCompletionCallback();
    }
  }

  get isFinished(): boolean {
    return this.elapsed >= this.duration;
  }

  get progress(): number {
    return Math.min(1, this.elapsed / this.duration);
  }

  private executeCompletionCallback(): void {
    this.completionCallback?.();
  }

  private executeUpdateCallback(): void {
    this.updateCallback?.(this);
  }
}
