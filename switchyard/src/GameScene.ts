import type { Scene, World } from "@waldrumpus/orb";

export class GameScene implements Scene {
  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {}

  update(dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {}
}
