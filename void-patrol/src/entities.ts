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
  Point,
  Shape,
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

function createRandomShape(radius: number): Shape {
  const points: Point[] = [];
  const pointCount = 13;
  const arc = (2 * Math.PI) / pointCount;
  for (let i = 0; i < pointCount; ++i) {
    const randomizedRadius = radius * (0.33 + 0.66 * Math.random());
    points.push({
      x: randomizedRadius * Math.cos(i * arc),
      y: randomizedRadius * -Math.sin(i * arc),
    });
  }
  return new Shape(points);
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
  const r = 8;

  return world.create(
    new Asteroid(),
    new Position(x, y),
    new Velocity(vx, vy),
    new Radius(r),
    createRandomShape(r),
  );
}
