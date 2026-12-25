import { World } from "@waldrumpus/orb";
import type { PlayerShip } from "./types";
import { Position, Projectile, Radius, Shape, Asteroid } from "./components";

export function renderPlayer(
  ctx: CanvasRenderingContext2D,
  player: PlayerShip,
): void {
  const { x, y } = player.position;
  const { angle } = player.heading;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(5, 5);
  ctx.lineTo(0, 2.5);
  ctx.lineTo(-5, 5);
  ctx.closePath();
  ctx.fillStyle = player.vitalSigns.alive ? "blue" : "red";
  ctx.lineWidth = 0.75;
  ctx.strokeStyle =
    player.thrust.force > 0
      ? "rgba(0, 255, 255, 0.5)"
      : "rgba(255, 255, 255, 0.5)";
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function renderHud(
  ctx: CanvasRenderingContext2D,
  player: PlayerShip,
  worldHeight: number,
  score: number,
): void {
  ctx.fillStyle = "lightblue";

  if (player.vitalSigns.alive) {
    ctx.fillText(`Score: ${score}`, 4, worldHeight - 8);
  } else {
    ctx.fillText(`Game Over! Final score: ${score}`, 60, 60);
    ctx.fillText("Press R to restart", 60, 90);
  }
}

export function renderProjectiles(
  ctx: CanvasRenderingContext2D,
  world: World,
): void {
  ctx.strokeStyle = "white";
  world.each([Position, Projectile], (_, p) => {
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 1, 1, 0, 0, 2 * Math.PI);
    ctx.closePath();
    ctx.stroke();
  });
}

export function renderAsteroids(
  ctx: CanvasRenderingContext2D,
  world: World,
): void {
  ctx.fillStyle = "lightblue";
  world.each([Position, Radius, Shape, Asteroid], (_, p, r, s) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.beginPath();
    ctx.moveTo(s.points[0].x, s.points[0].y);
    for (let i = 1; i < s.points.length; ++i) {
      ctx.lineTo(s.points[i].x, s.points[i].y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
}
