import { Entity, World } from "@waldrumpus/orb";
import {
  Car,
  Color,
  PathFollower,
  Position,
  Track,
} from "./components";

export function createCar(
  world: World,
  position: Position,
  color: Color,
  track: Track,
  length: number,
): Entity {
  return world.create(
    new Car(length),
    track,
    new PathFollower(track.path),
    position,
    color,
  );
}
