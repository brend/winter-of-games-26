import { FIRING_INTERVAL } from "./parameters";

export type Point = { x: number; y: number };

export class Player {}

export class Position {
  constructor(
    public x = 0,
    public y = 0,
  ) {}
}

export class Radius {
  constructor(public value: number) {}
}

export class Heading {
  constructor(public angle = 0) {}
}

export class Thrust {
  constructor(public force = 0) {}
}

export class Velocity {
  constructor(
    public vx = 0,
    public vy = 0,
  ) {}
}

export class Weapon {
  constructor(
    public fireInterval = FIRING_INTERVAL,
    public cooldownRemaining = 0,
  ) {}
}

export class Projectile {}

export class Asteroid {}

export class VitalSigns {
  constructor(public alive: boolean) {}
}

export class Shape {
  constructor(public points: Point[]) {}
}
