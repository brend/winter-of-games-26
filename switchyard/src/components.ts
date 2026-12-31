import { Entity } from "@waldrumpus/orb";
import { Path } from "./Path";

export class Track {
  constructor(
    public readonly path: Path,
    public readonly destination: Entity,
  ) {}
}

export class Car {
  constructor(public readonly length: number) {}
}

export class Junction {
  public setting = 0;
  constructor(public readonly tracks: Track[]) {}
  switch(): void {
    this.setting = (this.setting + 1) % this.tracks.length;
  }
}

export class Position {
  constructor(
    public x: number,
    public y: number,
  ) {}

  copy(): Position {
    return new Position(this.x, this.y);
  }
}

export class Color {
  constructor(public readonly value: string) {}
}

export class PathFollower {
  constructor(
    public readonly path: Path,
    public distance = 0,
    public speed = 100,
  ) {}

  get heading(): number {
    return this.path.tangentAngleAtDistance(this.distance);
  }
}
