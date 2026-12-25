import { World } from "@waldrumpus/orb";
import { Position, Projectile, Velocity } from "../components";

export function updateProjectiles(world: World, dt: number): void {
  world.each([Position, Velocity, Projectile], (_, p, v) => {
    p.x += v.vx * dt;
    p.y += v.vy * dt;
  });
}
