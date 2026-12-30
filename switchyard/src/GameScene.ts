import { Timer, type Entity, type Scene, type World } from "@waldrumpus/orb";
import {
  Car,
  Color,
  DestinationJunction,
  DestinationYard,
  PathFollower,
  Position,
  Yard,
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
  private readonly yards = new Map<string, Entity>();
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
      this.yards.set(
        colors[i],
        world.create(
          new Yard(),
          new Color(colors[i]),
          new Position(width - 40, ((i + 0.5) * height) / colors.length),
        ),
      );
    }
  }

  update(dt: number): void {
    this.spawn(dt);
    this.moveCars(dt);
    this.switchCarsGoingToJunction();
    this.processCarsGoingToYard();
  }

  private switchCarsGoingToJunction(): void {
    const switchedCars = this.world
      .query([Position, PathFollower, Color, DestinationJunction])
      .filter(
        ([_, p]) =>
          distance(p, new Position(this.width / 2, this.height / 2)) < EPSILON,
      );

    for (const [car, position, follower, color] of switchedCars) {
      this.world.remove(car, follower);
      const yard = this.yards.get(color.value);
      if (!yard) {
        throw new Error("no yard found with color " + color.value);
      }
      const yardPosition = this.world.get(yard, Position)!;
      const path = new Path(
        `M ${position.x} ${position.y} L ${yardPosition.x} ${yardPosition.y}`,
      );
      this.world.add(car, new PathFollower(path));
      this.world.add(car, new DestinationYard(color.value));
    }
  }

  private processCarsGoingToYard(): void {
    const switchedCars = this.world
      .query([Position, DestinationYard, Color])
      .filter(([_, p, d]) => {
        const yardPosition = this.world.get(
          this.yards.get(d.color)!,
          Position,
        )!;
        return distance(p, yardPosition) < EPSILON;
      });

    for (const [car, _, yard, carColor] of switchedCars) {
      if (yard.color === carColor.value) {
        console.log(`${carColor.value} car arrived!`);
      } else {
        console.log(`oh no! ${carColor.value} in the ${yard.color}} yard!`);
      }
      this.world.destroy(car);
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
    const color = ["red", "blue", "yellow"][Math.floor(Math.random() * 3)];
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
