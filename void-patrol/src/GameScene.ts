import { Entity, World, type Scene } from "@waldrumpus/orb";
import { createAsteroid, createPlayer, createProjectile } from "./entities";
import {
  Asteroid,
  Heading,
  Position,
  Projectile,
  Radius,
  Thrust,
  Velocity,
  Weapon,
} from "./components";
import { updateMovement } from "./systems/movement";
import { resolveAsteroidHits, resolvePlayerHits } from "./systems/collision";
import { ASTEROID_INTERVAL } from "./parameters";

type KeyCode = string;

export class GameScene implements Scene {
  private elapsed = 0;
  private readonly player: {
    entity: Entity;
    position: Position;
    heading: Heading;
    velocity: Velocity;
    thrust: Thrust;
    weapon: Weapon;
  };
  private readonly depressedKeys = new Set<KeyCode>();
  private asteroidTimer = ASTEROID_INTERVAL;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {
    const playerEntity = createPlayer(this.world, width / 2, height / 2);
    this.player = {
      entity: playerEntity,
      position: this.world.get(playerEntity, Position)!,
      heading: this.world.get(playerEntity, Heading)!,
      velocity: this.world.get(playerEntity, Velocity)!,
      thrust: this.world.get(playerEntity, Thrust)!,
      weapon: this.world.get(playerEntity, Weapon)!,
    };
  }

  update(dt: number): void {
    this.elapsed += dt;
    this.processInput(dt);
    this.applyPhysics(dt);
    this.wrap();
    this.cull();
    this.updateWeapons(dt);
    updateMovement(this.world, dt);
    this.spawnAsteroids(dt);
    this.resolveCollisions();
  }

  private resolveCollisions(): void {
    resolveAsteroidHits(this.world);
    resolvePlayerHits(this.world, this.player);
  }

  resolvePlayerHits(): void {
    throw new Error("Method not implemented.");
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

  private wrap(): void {
    const width = this.width;
    const height = this.height;

    this.world.each(
      [Position],
      (_, position) => {
        if (position.x > width) {
          position.x = width - position.x;
        } else if (position.x < 0) {
          position.x = width + position.x;
        }

        if (position.y > height) {
          position.y = height - position.y;
        } else if (position.y < 0) {
          position.y = height + position.y;
        }
      },
      { without: [Projectile] },
    );
  }

  private cull(): void {
    const width = this.width;
    const height = this.height;
    const outOfBoundsProjectiles = this.world.query([Position, Projectile]);

    for (const [entity, position] of outOfBoundsProjectiles) {
      if (
        position.x > width ||
        position.x < 0 ||
        position.y > height ||
        position.y < 0
      ) {
        this.world.destroy(entity);
      }
    }
  }

  private applyPhysics(dt: number): void {
    const { angle } = this.player.heading;
    const { velocity, position, thrust } = this.player;
    // Acceleration
    velocity.vx += Math.sin(angle) * thrust.force * dt;
    velocity.vy -= Math.cos(angle) * thrust.force * dt;
    // Damping
    const damping = Math.pow(0.99, dt * 60);
    velocity.vx *= damping;
    velocity.vy *= damping;
    // Integration
    position.x += velocity.vx * dt;
    position.y += velocity.vy * dt;
  }

  private processInput(dt: number): void {
    if (this.depressedKeys.has("KeyA")) {
      this.player.heading.angle -= dt * Math.PI;
    }

    if (this.depressedKeys.has("KeyD")) {
      this.player.heading.angle += dt * Math.PI;
    }

    this.player.heading.angle %= 2 * Math.PI;

    if (this.depressedKeys.has("KeyW")) {
      this.player.thrust.force = 100;
    } else {
      this.player.thrust.force = 0;
    }

    if (
      this.depressedKeys.has("Space") &&
      this.player.weapon.cooldownRemaining <= 0
    ) {
      createProjectile(this.world, this.player.position, this.player.heading);
      this.player.weapon.cooldownRemaining = this.player.weapon.fireInterval;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.renderPlayer(ctx);
    this.renderAsteroids(ctx);
    this.renderProjectiles(ctx);
  }

  private renderProjectiles(ctx: CanvasRenderingContext2D) {
    ctx.strokeStyle = "white";
    this.world.each([Position, Projectile], (_, p) => {
      ctx.strokeRect(p.x - 1, p.y - 1, 2, 2);
    });
  }

  private renderAsteroids(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "lightblue";
    this.world.each([Position, Radius, Asteroid], (_, p, r) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r.value, 0, 2 * Math.PI);
      ctx.closePath();
      ctx.fill();
    });
  }

  private renderPlayer(ctx: CanvasRenderingContext2D): void {
    const { x, y } = this.player.position;
    const { angle } = this.player.heading;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fillStyle = "blue";
    ctx.lineWidth = 0.75;
    ctx.strokeStyle =
      this.player.thrust.force > 0
        ? "rgba(255, 0, 0, 0.5)"
        : "rgba(255, 255, 255, 0.5)";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  onKeyDown(e: KeyboardEvent): void {
    this.depressedKeys.add(e.code);
  }

  onKeyUp(e: KeyboardEvent): void {
    this.depressedKeys.delete(e.code);
  }
}
