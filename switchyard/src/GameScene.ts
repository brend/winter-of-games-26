import { Timer, type Entity, type Scene, type World } from "@waldrumpus/orb";
import {
  Car,
  Color,
  Junction,
  PathFollower,
  Position,
  Track,
  Yard,
} from "./components";
import { Path } from "./Path";

const OBJECT_SIZE = 32;
const OBJECT_SIZE_2 = OBJECT_SIZE / 2;
const EPSILON = 1;

const BACKGROUND_COLOR = "#1c2523";
const TRACK_COLOR = "#89948c";
const HIGHLIGHT_COLOR = "#7dc79c";

function distance(a: Position, b: Position): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export class GameScene implements Scene {
  private readonly origin: Entity;
  private readonly junction: Entity;
  private readonly yards = new Map<string, Entity>();
  private readonly spawnTimer = new Timer(3);
  private readonly yardColors = ["red", "blue", "yellow"];

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {
    this.origin = world.create(
      new Position(40, height / 2),
      new Color("white"),
    );

    for (let i = 0; i < this.yardColors.length; ++i) {
      this.yards.set(
        this.yardColors[i],
        world.create(
          new Yard(),
          new Color(this.yardColors[i]),
          new Position(
            width - 40,
            ((i + 0.5) * height) / this.yardColors.length,
          ),
        ),
      );
    }

    const junctionPosition = new Position(width / 2, height / 2);
    const tracks: Track[] = [];
    for (const yard of this.yards.values()) {
      const yardPosition = this.world.get(yard, Position)!;
      tracks.push(
        new Track(
          new Path(
            `M ${junctionPosition.x} ${junctionPosition.y} L ${yardPosition.x} ${yardPosition.y}`,
          ),
          yard,
        ),
      );
    }
    this.junction = world.create(
      junctionPosition,
      new Color("gray"),
      new Junction(tracks),
    );
  }

  update(dt: number): void {
    this.spawn(dt);
    this.moveCars(dt);
    this.processCars();
  }

  private processCars(): void {
    const arrivedCars = this.world
      .query([Position, Track, PathFollower, Color, Car])
      .filter(
        ([_, carPosition, track]) =>
          distance(carPosition, this.world.get(track.destination, Position)!) <=
          EPSILON,
      );

    const finishedCars: Entity[] = [];

    for (const [car, position, track, follower, carColor] of arrivedCars) {
      this.world.remove(car, track);
      this.world.remove(car, follower);
      const destinationPosition = this.world.get(track.destination, Position)!;
      position.x = destinationPosition.x;
      position.y = destinationPosition.y;
      if (track.destination === this.junction) {
        const junction = this.world.get(this.junction, Junction)!;
        this.world.add(car, junction.tracks[junction.setting]);
        this.world.add(
          car,
          new PathFollower(junction.tracks[junction.setting].path),
        );
      } else {
        const yardColor = this.world.get(track.destination, Color)!;
        if (yardColor.value === carColor.value) {
          console.log("you scored a point");
        } else {
          console.log("you made a mistake");
        }
        finishedCars.push(car);
      }
    }

    for (const car of finishedCars) {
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

  private randomColor(): Color {
    const color = ["red", "blue", "yellow"][Math.floor(Math.random() * 3)];
    return new Color(color);
  }

  private spawn(dt: number): void {
    this.spawnTimer.advance(dt);
    if (!this.spawnTimer.isOver) {
      return;
    }
    const origin = this.world.get(this.origin, Position)!;
    const path = new Path(
      `M ${origin.x} ${origin.y} L ${this.width / 2} ${origin.y}`,
    );
    this.world.create(
      new Car(),
      new Track(path, this.junction),
      new PathFollower(path),
      origin.copy(),
      this.randomColor(),
    );
    this.spawnTimer.reset();
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, this.width, this.height);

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
      for (let i = 0; i < j.tracks.length; ++i) {
        ctx.strokeStyle = TRACK_COLOR;
        ctx.lineWidth = 31;
        j.tracks[i].path.stroke(ctx);
      }

      for (let i = 0; i < j.tracks.length; ++i) {
        ctx.strokeStyle = BACKGROUND_COLOR;
        ctx.lineWidth = 19;
        j.tracks[i].path.stroke(ctx);
      }

      ctx.lineWidth = 7;
      ctx.strokeStyle = HIGHLIGHT_COLOR;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(
        this.width - 40,
        ((j.setting + 0.5) * this.height) / j.tracks.length,
      );
      ctx.stroke();
    }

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
  }

  onPointerDown(x: number, y: number): void {
    const junctionPosition = this.world.get(this.junction, Position)!;
    if (inside({ x, y }, junctionPosition)) {
      const blargl = 3;
      const junction = this.world.get(this.junction, Junction)!;
      junction.setting = (junction.setting + 1) % blargl;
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
