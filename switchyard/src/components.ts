import { Path } from "./Path";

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
  constructor(public value: string) {}
}

export class Car {}

export class PathFollower {
  constructor(
    public path: Path,
    public distance = 0,
    public speed = 100,
  ) {}
}

export class DestinationJunction {}
