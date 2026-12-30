import { Path } from "./Path";

export class Car {}

export class Yard {}

export class Junction {
  public setting = 0;
  constructor(public readonly settingCount: number) {}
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
}

export class DestinationJunction {}

export class DestinationYard {
  constructor(public readonly color: string) {}
}
