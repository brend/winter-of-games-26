import { Timer, type Entity, type Scene, type World } from "@waldrumpus/orb";
import {
  Car,
  Color,
  DestinationJunction,
  DestinationYard,
  Junction,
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
  private readonly junction: Entity;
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

    this.junction = world.create(
      new Position(width / 2, height / 2),
      new Color("gray"),
      new Junction(colors.length),
    );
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
    for (const [_, p, c] of this.world.iterate([Position, Color], {
      without: [Junction],
    })) {
      ctx.fillStyle = c.value;
      ctx.fillRect(
        p.x - OBJECT_SIZE_2,
        p.y - OBJECT_SIZE_2,
        OBJECT_SIZE,
        OBJECT_SIZE,
      );
    }

    for (const [_, p, c, j] of this.world.iterate([
      Position,
      Color,
      Junction,
    ])) {
      ctx.lineWidth = 1;
      ctx.fillStyle = c.value;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, OBJECT_SIZE, OBJECT_SIZE, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.strokeStyle = "white";
      for (let i = 0; i < j.settingCount; ++i) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(this.width - 40, ((i + 0.5) * this.height) / j.settingCount);
        ctx.stroke();
      }
      ctx.lineWidth = 3;
      ctx.strokeStyle = "purple";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(
        this.width - 40,
        ((j.setting + 0.5) * this.height) / j.settingCount,
      );
      ctx.stroke();
    }
  }

  onPointerDown(x: number, y: number): void {
    const junctionPosition = this.world.get(this.junction, Position)!;
    if (inside({ x, y }, junctionPosition)) {
      const junction = this.world.get(this.junction, Junction)!;
      junction.setting = (junction.setting + 1) % junction.settingCount;
    }
  }
}

interface Point {
  x: number;
  y: number;
}

function inside(a: Point, b: Point): boolean {
  return Math.hypot(b.x - a.x, b.y - a.y) <= OBJECT_SIZE_2;
}
