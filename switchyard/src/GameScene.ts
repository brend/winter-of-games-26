import { Timer, type Entity, type Scene, type World } from "@waldrumpus/orb";
import {
  Car,
  Color,
  Junction,
  PathFollower,
  Position,
  Track,
} from "./components";
import { createCar } from "./entities";
import { createLevel, type LevelDefinition } from "./levels";

export const EPSILON = 1;
const FRAME_COLOR = "#181818";
const BOARD_COLOR = "#1c2523";
const GUIDE_COLOR = "#55605a";
const RAIL_COLOR = "#89948c";
const TRACK_BED_COLOR = "#222b25";
const SWITCH_FACE_COLOR = "#35423c";
const SWITCH_MARK_COLOR = "#e2e9e3";
const COUNTER_COLOR = "#afbbb3";
const SWITCH_ROUTE_COLOR = "#c4cec7";
const BOARD_INSET_X = 11.5;
const BOARD_INSET_Y = 10.5;
const BOARD_RADIUS = 19;
const TRACK_WIDTH = 28.5;
const TRACK_BED_WIDTH = 16.5;
const HIGHLIGHT_WIDTH = 5;
const SWITCH_RADIUS = 33.5;
const SWITCH_RIM_WIDTH = 4.75;
const YARD_WIDTH = 45;
const YARD_HEIGHT = 67;
const CAR_LENGTHS = [83, 52, 69];
const CAR_HEIGHT = 38;

function distance(a: Position, b: Position): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export class GameScene implements Scene {
  private readonly origin: Entity;
  private readonly yardColors: readonly string[];
  private readonly spawnTimer = new Timer(3);
  private delivered = 0;
  private nextCarLength = 0;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
    level: LevelDefinition,
  ) {
    const { origin, yardColors } = createLevel(world, level);
    this.origin = origin;
    this.yardColors = yardColors;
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

      const junction = this.world.get(track.destination, Junction)!;
      if (junction.tracks.length > 0) {
        const nextTrack = junction.tracks[junction.setting];
        this.world.add(car, nextTrack);
        this.world.add(car, new PathFollower(nextTrack.path, 0, follower.speed));
      } else {
        const yardColor = this.world.get(track.destination, Color)!;
        if (yardColor.value === carColor.value) {
          this.delivered += 1;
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
    const index = Math.floor(Math.random() * this.yardColors.length);
    return new Color(this.yardColors[index]);
  }

  private spawn(dt: number): void {
    this.spawnTimer.advance(dt);
    if (!this.spawnTimer.isOver) {
      return;
    }
    const origin = this.world.get(this.origin, Position)!;
    const junction = this.world.get(this.origin, Junction)!;
    const track = junction.tracks[0];

    createCar(
      this.world,
      origin.copy(),
      this.randomColor(),
      track,
      CAR_LENGTHS[this.nextCarLength],
    );
    this.nextCarLength = (this.nextCarLength + 1) % CAR_LENGTHS.length;
    this.spawnTimer.reset();
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.renderBackground(ctx);
    this.renderTracks(ctx);
    this.renderCars(ctx);
    this.renderJunctions(ctx);
    ctx.fillStyle = COUNTER_COLOR;
    ctx.font = "24px monospace";
    ctx.fillText(
      `DELIVERED: ${String(this.delivered).padStart(3, "0")}`,
      47,
      58,
    );
  }

  private renderBackground(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = FRAME_COLOR;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.fillStyle = BOARD_COLOR;
    ctx.beginPath();
    ctx.roundRect(
      BOARD_INSET_X,
      BOARD_INSET_Y,
      this.width - 2 * BOARD_INSET_X,
      this.height - 2 * BOARD_INSET_Y,
      BOARD_RADIUS,
    );
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = GUIDE_COLOR;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 16.5]);
    ctx.beginPath();
    for (const [, position, junction] of this.world.iterate([Position, Junction])) {
      if (junction.tracks.length === 0 && position.y !== this.height / 2) {
        ctx.moveTo(71, position.y);
        ctx.lineTo(position.x, position.y);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  private renderTracks(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.lineCap = "round";
    for (const [width, color] of [
      [TRACK_WIDTH, RAIL_COLOR],
      [TRACK_BED_WIDTH, TRACK_BED_COLOR],
    ] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      for (const [_, junction] of this.world.iterate([Junction])) {
        for (const track of junction.tracks) {
          track.path.stroke(ctx);
        }
      }
    }
    ctx.lineWidth = HIGHLIGHT_WIDTH;
    for (const [, junction] of this.world.iterate([Junction])) {
      if (junction.tracks.length < 2) continue;
      const selectedTrack = junction.tracks[junction.setting];
      ctx.strokeStyle =
        this.world.get(selectedTrack.destination, Color)?.value ??
        SWITCH_ROUTE_COLOR;
      selectedTrack.path.stroke(ctx);
    }
    ctx.restore();
  }

  private renderJunctions(ctx: CanvasRenderingContext2D): void {
    for (const [_, position, color, junction] of this.world.iterate([
      Position,
      Color,
      Junction,
    ])) {
      if (junction.tracks.length > 0) continue;
      ctx.fillStyle = color.value;
      ctx.beginPath();
      ctx.roundRect(
        position.x - YARD_WIDTH / 2,
        position.y - YARD_HEIGHT / 2,
        YARD_WIDTH,
        YARD_HEIGHT,
        7.5,
      );
      ctx.fill();
    }

    for (const [, position, junction] of this.world.iterate([Position, Junction])) {
      if (junction.tracks.length > 1) this.renderSwitch(ctx, position, junction);
    }
  }

  private renderSwitch(
    ctx: CanvasRenderingContext2D,
    position: Position,
    junction: Junction,
  ): void {
    const destination = this.world.get(
      junction.tracks[junction.setting].destination,
      Position,
    )!;
    const leverAngle = Math.atan2(
      destination.y - position.y,
      (destination.x - position.x) * 0.45,
    );
    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.fillStyle = SWITCH_FACE_COLOR;
    ctx.strokeStyle = SWITCH_MARK_COLOR;
    ctx.lineWidth = SWITCH_RIM_WIDTH;
    ctx.beginPath();
    ctx.arc(0, 0, SWITCH_RADIUS - SWITCH_RIM_WIDTH / 2, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(leverAngle);
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.lineTo(17, 0);
    ctx.stroke();
    ctx.restore();
  }

  private renderCars(ctx: CanvasRenderingContext2D): void {
    for (const [_, position, color, follower, car] of this.world.iterate([
      Position,
      Color,
      PathFollower,
      Car,
    ])) {
      ctx.save();
      ctx.translate(position.x, position.y);
      ctx.rotate(follower.heading);
      ctx.fillStyle = color.value;
      ctx.beginPath();
      ctx.roundRect(
        -car.length / 2,
        -CAR_HEIGHT / 2,
        car.length,
        CAR_HEIGHT,
        8,
      );
      ctx.fill();
      ctx.restore();
    }
  }

  onPointerDown(x: number, y: number): void {
    for (const [, position, junction] of this.world.iterate([Position, Junction])) {
      if (
        junction.tracks.length > 1 &&
        Math.hypot(x - position.x, y - position.y) <= SWITCH_RADIUS
      ) {
        junction.switch();
        return;
      }
    }
  }
}
