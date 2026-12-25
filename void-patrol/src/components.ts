export class Player {}

export class Position {
  constructor(
    public x = 0,
    public y = 0,
  ) {}

  add(offset: { vx: number; vy: number }): void {
    this.x += offset.vx;
    this.y += offset.vy;
  }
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
    public fireInterval = 0.25,
    public cooldownRemaining = 0,
  ) {}
}

export class Projectile {}
