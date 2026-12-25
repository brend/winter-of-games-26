import { World } from "@waldrumpus/orb";
import type { PlayerShip } from "./types";
import { Position, Projectile, Radius, Shape, Asteroid } from "./components";
import { createNoise2D } from "simplex-noise";
import { WORLD_HEIGHT, WORLD_WIDTH, WORLD_ZOOM } from "./parameters";

const noise = createNoise2D();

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
    ctx.fillText("Press R or tap Restart", 60, 90);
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
  ctx.fillStyle = "#d46b2b";
  ctx.strokeStyle = "#9e5020";
  ctx.lineWidth = 0.5;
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
    ctx.stroke();
    ctx.restore();
  });
}

const background = document.createElement("canvas");
background.width = WORLD_WIDTH;
background.height = WORLD_HEIGHT;
const backgroundContext = background.getContext("2d")!;
const backgroundImage = backgroundContext.createImageData(WORLD_WIDTH, WORLD_HEIGHT);
let noiseOffset = 0;

export function renderBackground(ctx: CanvasRenderingContext2D): void {
  const { width, height, data } = backgroundImage;
  const scale = 0.0005 * WORLD_ZOOM;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = noise(x * scale + noiseOffset, y * scale + noiseOffset);
      const gray = Math.round((value + 1) * 127.5);
      const index = (y * width + x) * 4;

      data[index] = gray * 0.3;
      data[index + 1] = gray * 0.3;
      data[index + 2] = gray * 0.9;
      data[index + 3] = 180;
    }
  }

  noiseOffset += 0.001;

  backgroundContext.putImageData(backgroundImage, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(background, 0, 0);
}
