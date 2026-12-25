import { World, type KeyboardState, type Scene } from "@waldrumpus/orb";
import { createAsteroid, createPlayer, createProjectile } from "./entities";
import {
  Asteroid,
  Heading,
  Position,
  Projectile,
  Thrust,
  Velocity,
  VitalSigns,
  Weapon,
} from "./components";
import { applyPhysics, cull, updateMovement, wrap } from "./systems/movement";
import { resolveAsteroidHits, resolvePlayerHits } from "./systems/collision";
import { ASTEROID_INTERVAL } from "./parameters";
import {
  renderAsteroids,
  renderBackground,
  renderHud,
  renderPlayer,
  renderProjectiles,
} from "./rendering";
import { PlayerShip } from "./types";
import type { TouchControls } from "./input/TouchControls";

const FLIGHT_KEYS = {
  turnLeft: "KeyA",
  turnRight: "KeyD",
  thrust: "KeyW",
  fire: "Space",
};

type FlightAction = keyof typeof FLIGHT_KEYS;
export type GameAction = FlightAction | "restart";

export class GameScene implements Scene {
  private player: PlayerShip;
  private asteroidTimer = ASTEROID_INTERVAL;
  private score = 0;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
    private readonly touch: TouchControls<GameAction>,
  ) {
    this.player = this.reset();
  }

  update(dt: number, keyboard?: KeyboardState): void {
    this.processInput(dt, keyboard);
    applyPhysics(this.player, dt);
    wrap(this.world, this.width, this.height);
    cull(this.world, this.width, this.height);
    this.updateWeapons(dt);
    updateMovement(this.world, dt);
    this.spawnAsteroids(dt);
    this.resolveCollisions();
  }

  private resolveCollisions(): void {
    this.score += resolveAsteroidHits(this.world);
    resolvePlayerHits(this.world, this.player);
  }

  private spawnAsteroids(dt: number): void {
    this.asteroidTimer -= dt;
    if (this.asteroidTimer <= 0) {
      createAsteroid(this.world, this.width, this.height);
      this.asteroidTimer = ASTEROID_INTERVAL;
    }
  }

  private updateWeapons(dt: number): void {
    this.player.weapon.cooldownRemaining -= dt;
  }

  private processInput(dt: number, keyboard?: KeyboardState): void {
    if (this.touch.consumePress("restart") || keyboard?.wasPressed("KeyR")) {
      this.reset();
    }

    const turnLeft = this.isActive("turnLeft", keyboard);
    const turnRight = this.isActive("turnRight", keyboard);
    const thrust = this.isActive("thrust", keyboard);
    const fire = this.isActive("fire", keyboard);

    if (!this.player.vitalSigns.alive) {
      this.player.thrust.force = 0;
      return;
    }

    if (turnLeft) {
      this.player.heading.angle -= dt * Math.PI;
    }

    if (turnRight) {
      this.player.heading.angle += dt * Math.PI;
    }

    this.player.heading.angle %= 2 * Math.PI;

    this.player.thrust.force = thrust ? 100 : 0;

    if (fire && this.player.weapon.cooldownRemaining <= 0) {
      createProjectile(this.world, this.player.position, this.player.heading);
      this.player.weapon.cooldownRemaining = this.player.weapon.fireInterval;
    }
  }

  private isActive(action: FlightAction, keyboard?: KeyboardState): boolean {
    return this.touch.consumePress(action)
      || this.touch.isDown(action)
      || (keyboard?.isDown(FLIGHT_KEYS[action]) ?? false);
  }

  render(ctx: CanvasRenderingContext2D): void {
    renderBackground(ctx);
    renderPlayer(ctx, this.player);
    renderAsteroids(ctx, this.world);
    renderProjectiles(ctx, this.world);
    renderHud(ctx, this.player, this.height, this.score);
  }

  private reset(): PlayerShip {
    const entities = [
      ...this.world.query([Asteroid]).map(([e]) => e),
      ...this.world.query([Projectile]).map(([e]) => e),
    ];

    if (this.player?.entity !== undefined) {
      entities.push(this.player.entity);
    }

    for (const e of entities) {
      this.world.destroy(e);
    }

    this.score = 0;
    this.asteroidTimer = ASTEROID_INTERVAL;
    const playerEntity = createPlayer(
      this.world,
      this.width / 2,
      this.height / 2,
    );
    this.player = {
      entity: playerEntity,
      position: this.world.get(playerEntity, Position)!,
      heading: this.world.get(playerEntity, Heading)!,
      velocity: this.world.get(playerEntity, Velocity)!,
      thrust: this.world.get(playerEntity, Thrust)!,
      weapon: this.world.get(playerEntity, Weapon)!,
      vitalSigns: this.world.get(playerEntity, VitalSigns)!,
    };
    return this.player;
  }
}
