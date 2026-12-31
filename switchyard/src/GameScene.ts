import { Timer, type Entity, type Scene, type World } from "@waldrumpus/orb";
import {
  Car,
  Color,
  Junction,
  PathFollower,
  Position,
  Track,
} from "./components";
import { createCar, createJunction } from "./entities";
import {
  EPSILON,
  OBJECT_SIZE,
  OBJECT_SIZE_2,
  TRACK_WIDTH,
  TRACK_WIDTH_2,
  TRACK_WIDTH_4,
  inside,
} from "./geometry";

const BACKGROUND_COLOR = "#1c2523";
const TRACK_COLOR = "#89948c";
const HIGHLIGHT_COLOR = "#7dc79c";

function distance(a: Position, b: Position): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export class GameScene implements Scene {
  private readonly origin: Entity;
  private readonly spawnTimer = new Timer(3);
  private readonly yardColors = ["red", "blue", "yellow"];

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {
    // final destinations ("yards") have a color and no outgoing tracks
    const yards: Entity[] = [];
    for (let i = 0; i < this.yardColors.length; ++i) {
      const position = new Position(
        width - 40,
        ((i + 0.5) * height) / this.yardColors.length,
      );
      const color = new Color(this.yardColors[i]);
      yards.push(createJunction(world, position, color, []));
    }

    // switchyard has the yards as its destination
    const junctionPosition = new Position(width / 2, height / 2);
    const switchyard = createJunction(
      world,
      junctionPosition,
      new Color("gray"),
      yards,
    );

    // the origin has the switchyard as its destination
    this.origin = createJunction(
      world,
      new Position(-OBJECT_SIZE, height / 2),
      new Color("white"),
      [switchyard],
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

      if (this.isSwitchyard(track.destination)) {
        const junction = this.world.get(track.destination, Junction)!;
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

  private isSwitchyard(e: Entity): boolean {
    const junction = this.world.get(e, Junction);
    if (!junction) {
      throw new Error("not a junction");
    }
    return junction.tracks.length > 0;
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
    // const path = new Path(
    //   `M ${origin.x} ${origin.y} L ${this.width / 2} ${origin.y}`,
    // );
    const junction = this.world.get(this.origin, Junction)!;
    const track = junction.tracks[0];

    createCar(this.world, origin.copy(), this.randomColor(), track);
    this.spawnTimer.reset();
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.renderBackground(ctx);
    this.renderTracks(ctx);
    this.renderJunctions(ctx);
    this.renderCars(ctx);
  }

  private renderBackground(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private renderTracks(ctx: CanvasRenderingContext2D): void {
    for (const [_, j] of this.world.iterate([Junction])) {
      for (const track of j.tracks) {
        ctx.strokeStyle = TRACK_COLOR;
        ctx.lineWidth = TRACK_WIDTH;
        track.path.stroke(ctx);
      }

      for (const track of j.tracks) {
        ctx.strokeStyle = BACKGROUND_COLOR;
        ctx.lineWidth = TRACK_WIDTH_2;
        track.path.stroke(ctx);
      }

      const selectedTrack = j.tracks[j.setting];
      if (selectedTrack) {
        ctx.lineWidth = TRACK_WIDTH_4;
        ctx.strokeStyle = HIGHLIGHT_COLOR;
        selectedTrack.path.stroke(ctx);
      }
    }
  }

  private renderJunctions(ctx: CanvasRenderingContext2D): void {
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
    }
  }

  private renderCars(ctx: CanvasRenderingContext2D): void {
    for (const [_, position, color, follower] of this.world.iterate([
      Position,
      Color,
      PathFollower,
      Car,
    ])) {
      const carAngle = follower.heading;
      ctx.save();
      ctx.translate(position.x, position.y);
      ctx.rotate(carAngle);
      ctx.fillStyle = color.value;
      ctx.fillRect(-OBJECT_SIZE_2, -OBJECT_SIZE_2, OBJECT_SIZE, OBJECT_SIZE);
      ctx.restore();
    }
  }

  onPointerDown(x: number, y: number): void {
    for (const [_, position, junction] of this.world.iterate([
      Position,
      Junction,
    ])) {
      if (inside({ x, y }, position)) {
        junction.switch();
      }
    }
  }
}
