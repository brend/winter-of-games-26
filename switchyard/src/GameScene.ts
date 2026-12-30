import { Timer, type Entity, type Scene, type World } from "@waldrumpus/orb";
import {
  Car,
  Color,
  DestinationJunction,
  PathFollower,
  Position,
} from "./components";
import { Path } from "./Path";

const OBJECT_SIZE = 32;
const OBJECT_SIZE_2 = OBJECT_SIZE / 2;
const EPSILON = 1;

function distance(a: Position, b: Position): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export class GameScene implements Scene {
  private readonly origin: Entity;
  private readonly destinations: Entity[] = [];
  private readonly spawnTimer = new Timer(3);

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {
    this.origin = world.create(
      new Position(40, height / 2),
      new Color("white"),
    );
    const colors = ["red", "blue", "yellow"];
    for (let i = 0; i < colors.length; ++i) {
      this.destinations.push(
        world.create(
          new Color(colors[i]),
          new Position(width - 40, ((i + 0.5) * height) / colors.length),
        ),
      );
    }
  }

  update(dt: number): void {
    this.spawn(dt);
    this.moveCars(dt);
    this.switchCars();
  }

  private switchCars(): void {
    const switchedCars = this.world
      .query([Position, PathFollower, DestinationJunction])
      .filter(
        ([_, p]) =>
          distance(p, new Position(this.width / 2, this.height / 2)) < EPSILON,
      );

    for (const [car, position, follower] of switchedCars) {
      console.log("switching", car);
      this.world.remove(car, follower);
      const path = new Path(
        `M ${position.x} ${position.y} L ${this.width} ${0}`,
      );
      this.world.add(car, new PathFollower(path));
    }
  }

  private moveCars(dt: number): void {
    for (const [_, mf, p] of this.world.iterate([PathFollower, Position])) {
      mf.distance += mf.speed * dt;
      const point = mf.path.pointAtDistance(mf.distance);
      p.x = point.x;
      p.y = point.y;
    }
  }

  private spawn(dt: number): void {
    this.spawnTimer.advance(dt);
    if (!this.spawnTimer.isOver) {
      return;
    }
    const origin = this.world.get(this.origin, Position)!;
    const color = "yellow";
    const path = new Path(
      `M ${origin.x} ${origin.y} L ${this.width / 2} ${origin.y}`,
    );
    this.world.create(
      new Car(),
      new DestinationJunction(),
      origin.copy(),
      new Color(color),
      new PathFollower(path),
    );
    this.spawnTimer.reset();
  }

  render(ctx: CanvasRenderingContext2D): void {
    for (const [_, p, c] of this.world.iterate([Position, Color])) {
      ctx.fillStyle = c.value;
      ctx.fillRect(
        p.x - OBJECT_SIZE_2,
        p.y - OBJECT_SIZE_2,
        OBJECT_SIZE,
        OBJECT_SIZE,
      );
    }
  }
}
