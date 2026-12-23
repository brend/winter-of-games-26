import { Entity, World, type Scene } from "@waldrumpus/orb";
import { createPlayer } from "./entities";
import { Heading, Position } from "./components";

export class GameScene implements Scene {
  private elapsed = 0;
  private readonly world = new World();
  private readonly player: {
    entity: Entity;
    position: Position;
    heading: Heading;
  };

  constructor(
    private readonly width: number,
    private readonly height: number,
  ) {
    const playerEntity = createPlayer(this.world, width / 2, height / 2);
    this.player = {
      entity: playerEntity,
      position: this.world.get(playerEntity, Position)!,
      heading: this.world.get(playerEntity, Heading)!,
    };
  }

  update(dt: number): void {
    this.elapsed += dt;
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.renderPlayer(ctx);
  }

  private renderPlayer(ctx: CanvasRenderingContext2D): void {
    const { x, y } = this.player.position;
    const { angle } = this.player.heading;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(10, 10);
    ctx.lineTo(0, 5);
    ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fillStyle = "blue";
    ctx.strokeStyle = "white";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
