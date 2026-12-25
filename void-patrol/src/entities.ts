import { Entity, World } from "@waldrumpus/orb";
import {
  Position,
  Heading,
  Player,
  Thrust,
  Velocity,
  Weapon,
  Projectile,
} from "./components";

export const PROJECTILE_SPEED = 128;

export function createPlayer(world: World, x: number, y: number): Entity {
  return world.create(
    new Player(),
    new Position(x, y),
    new Heading(),
    new Velocity(),
    new Thrust(),
    new Weapon(),
  );
}

export function createProjectile(
  world: World,
  position: Position,
  heading: Heading,
): Entity {
  const vx = PROJECTILE_SPEED * Math.sin(heading.angle);
  const vy = PROJECTILE_SPEED * -Math.cos(heading.angle);

  return world.create(
    new Projectile(),
    new Position(position.x, position.y),
    new Velocity(vx, vy),
  );
}
