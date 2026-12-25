import { Entity, World } from "@waldrumpus/orb";
import {
  Position,
  Heading,
  Player,
  Thrust,
  Velocity,
  Weapon,
  Projectile,
  Asteroid,
  Radius,
  VitalSigns,
} from "./components";
import { PROJECTILE_SPEED, ASTEROID_SPPED } from "./parameters";

export function createPlayer(world: World, x: number, y: number): Entity {
  return world.create(
    new Player(),
    new Position(x, y),
    new Heading(),
    new Velocity(),
    new Thrust(),
    new Weapon(),
    new VitalSigns(true),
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

export function createAsteroid(
  world: World,
  worldWidth: number,
  worldHeight: number,
): Entity {
  const x = Math.random() * worldWidth;
  const y = Math.random() * worldHeight;
  const a = Math.random() * Math.PI * 2;
  const vx = ASTEROID_SPPED * -Math.cos(a);
  const vy = ASTEROID_SPPED * Math.sin(a);

  return world.create(
    new Asteroid(),
    new Position(x, y),
    new Velocity(vx, vy),
    new Radius(8),
  );
}
