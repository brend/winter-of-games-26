import { World } from "@waldrumpus/orb";
import {
  Position,
  Radius,
  Asteroid,
  Projectile,
  VitalSigns,
} from "../components";

function inside(point: Position, origin: Position, radius: Radius): boolean {
  const dx = point.x - origin.x;
  const dy = point.y - origin.y;
  const d = Math.hypot(dx, dy);
  return d <= radius.value;
}

export function resolveAsteroidHits(world: World): void {
  const asteroids = world.query([Position, Radius, Asteroid]);
  const projectiles = world.query([Position, Projectile]);

  for (const [projectile, projectilePosition] of projectiles) {
    for (const [asteroid, asteroidPosition, asteroidRadius] of asteroids) {
      if (!world.isAlive(asteroid)) {
        continue;
      }

      if (inside(projectilePosition, asteroidPosition, asteroidRadius)) {
        world.destroy(asteroid);
        world.destroy(projectile);
        break;
      }
    }
  }
}

export function resolvePlayerHits(
  world: World,
  player: {
    position: Position;
    vitalSigns: VitalSigns;
  },
): void {
  if (!player.vitalSigns.alive) {
    return;
  }

  const asteroids = world.query([Position, Radius, Asteroid]);

  for (const [_, asteroidPosition, asteroidRadius] of asteroids) {
    if (inside(player.position, asteroidPosition, asteroidRadius)) {
      player.vitalSigns.alive = false;
      break;
    }
  }
}
