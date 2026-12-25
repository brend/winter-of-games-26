import { World } from "@waldrumpus/orb";
import { Player, Position, Velocity } from "../components";

export function updateMovement(world: World, dt: number): void {
  world.each(
    [Position, Velocity],
    (_, p, v) => {
      p.x += v.vx * dt;
      p.y += v.vy * dt;
    },
    { without: [Player] },
  );
}
