import { World, type Scene } from "@waldrumpus/orb";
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

type KeyCode = string;

export class GameScene implements Scene {
  private player: PlayerShip;
  private readonly depressedKeys = new Set<KeyCode>();
  private asteroidTimer = ASTEROID_INTERVAL;
  private score = 0;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {
    this.player = this.reset();
  }

  update(dt: number): void {
    this.processInput(dt);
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

  private processInput(dt: number): void {
    this.processMenuInput();

    if (!this.player.vitalSigns.alive) {
      return;
    }

    this.processControlInput(dt);
  }

  private processMenuInput(): void {
    if (this.isPressed("KeyR")) {
      this.reset();
    }
  }

  private processControlInput(dt: number): void {
    if (this.isPressed("KeyA")) {
      this.player.heading.angle -= dt * Math.PI;
    }

    if (this.isPressed("KeyD")) {
      this.player.heading.angle += dt * Math.PI;
    }

    this.player.heading.angle %= 2 * Math.PI;

    if (this.isPressed("KeyW")) {
      this.player.thrust.force = 100;
    } else {
      this.player.thrust.force = 0;
    }

    if (this.isPressed("Space") && this.player.weapon.cooldownRemaining <= 0) {
      createProjectile(this.world, this.player.position, this.player.heading);
      this.player.weapon.cooldownRemaining = this.player.weapon.fireInterval;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    renderBackground(ctx);
    renderPlayer(ctx, this.player);
    renderAsteroids(ctx, this.world);
    renderProjectiles(ctx, this.world);
    renderHud(ctx, this.player, this.height, this.score);
  }

  onKeyDown(e: KeyboardEvent): void {
    this.depressedKeys.add(e.code);
  }

  onKeyUp(e: KeyboardEvent): void {
    this.depressedKeys.delete(e.code);
  }

  private isPressed(keyCode: string): boolean {
    return this.depressedKeys.has(keyCode);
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

    this.depressedKeys.clear();
    this.score = 0;
    this.asteroidTimer = ASTEROID_INTERVAL;
    console.log(this.world, this.width, this.height);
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
