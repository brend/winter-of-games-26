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
import path from "path";

export function createJunction(
  world: World,
  position: Position,
  color: Color,
  destinations: Entity[],
): Entity {
  const outgoingTracks: Track[] = [];
  for (const destination of destinations) {
    const destinationPosition = world.get(destination, Position)!;
    outgoingTracks.push(
      new Track(
        new Path(
          `M ${position.x} ${position.y} L ${destinationPosition.x} ${destinationPosition.y}`,
        ),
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
): Entity {
  return world.create(
    new Car(),
    track,
    new PathFollower(track.path),
    position,
    color,
  );
}
