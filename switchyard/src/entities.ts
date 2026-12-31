import { Entity, World } from "@waldrumpus/orb";
import {
  Car,
  Color,
  Junction,
  PathFollower,
  Position,
  Track,
} from "./components";
import { Path } from "./Path";

export function createJunction(
  world: World,
  position: Position,
  color: Color,
  destinations: Entity[],
  createPath = (start: Position, end: Position) =>
    new Path(`M ${start.x} ${start.y} L ${end.x} ${end.y}`),
): Entity {
  const outgoingTracks: Track[] = [];
  for (const destination of destinations) {
    const destinationPosition = world.get(destination, Position)!;
    outgoingTracks.push(
      new Track(
        createPath(position, destinationPosition),
        destination,
      ),
    );
  }
  return world.create(position, color, new Junction(outgoingTracks));
}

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
