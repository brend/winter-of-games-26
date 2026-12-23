import { Entity, World } from "@waldrumpus/orb";
import { Position, Heading, Player, Thrust, Velocity } from "./components";

export function createPlayer(world: World, x: number, y: number): Entity {
  return world.create(
    new Player(),
    new Position(x, y),
    new Heading(),
    new Velocity(),
    new Thrust(),
  );
}
