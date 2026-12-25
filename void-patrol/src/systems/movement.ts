import { World } from "@waldrumpus/orb";
import { Player, Position, Projectile, Velocity } from "../components";
import { PlayerShip } from "../types";

export function updateMovement(world: World, dt: number): void {
  world.each(
    [Position, Velocity],
    (_, p, v) => {
      p.x += v.vx * dt;
      p.y += v.vy * dt;
    },
    { without: [Player] },
  );
}

export function wrap(
  world: World,
  worldWidth: number,
  worldHeight: number,
): void {
  world.each(
    [Position],
    (_, position) => {
      if (position.x > worldWidth) {
        position.x = worldWidth - position.x;
      } else if (position.x < 0) {
        position.x = worldWidth + position.x;
      }

      if (position.y > worldHeight) {
        position.y = worldHeight - position.y;
      } else if (position.y < 0) {
        position.y = worldHeight + position.y;
      }
    },
    { without: [Projectile] },
  );
}

export function cull(
  world: World,
  worldWidth: number,
  worldHeight: number,
): void {
  const outOfBoundsProjectiles = world.query([Position, Projectile]);

  for (const [entity, position] of outOfBoundsProjectiles) {
    if (
      position.x > worldWidth ||
      position.x < 0 ||
      position.y > worldHeight ||
      position.y < 0
    ) {
      world.destroy(entity);
    }
  }
}

export function applyPhysics(player: PlayerShip, dt: number): void {
  const { angle } = player.heading;
  const { velocity, position, thrust } = player;
  // Acceleration
  velocity.vx += Math.sin(angle) * thrust.force * dt;
  velocity.vy -= Math.cos(angle) * thrust.force * dt;
  // Damping
  const damping = Math.pow(0.99, dt * 60);
  velocity.vx *= damping;
  velocity.vy *= damping;
  // Integration
  position.x += velocity.vx * dt;
  position.y += velocity.vy * dt;
}
