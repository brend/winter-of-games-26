import { Entity, World, type Scene } from "@waldrumpus/orb";
import { createAsteroid, createPlayer, createProjectile } from "./entities";
import {
  Asteroid,
  Heading,
  Position,
  Projectile,
  Radius,
  Shape,
  Thrust,
  Velocity,
  VitalSigns,
  Weapon,
} from "./components";
import { updateMovement } from "./systems/movement";
import { resolveAsteroidHits, resolvePlayerHits } from "./systems/collision";
import { ASTEROID_INTERVAL, WORLD_HEIGHT } from "./parameters";

type KeyCode = string;

type Player = {
  entity: Entity;
  position: Position;
  heading: Heading;
  velocity: Velocity;
  thrust: Thrust;
  weapon: Weapon;
  vitalSigns: VitalSigns;
};

export class GameScene implements Scene {
  private player: Player;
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
    const playerAliveBefore = this.player.vitalSigns.alive;
    this.processInput(dt);
    this.applyPhysics(dt);
    this.wrap();
    this.cull();
    this.updateWeapons(dt);
    updateMovement(this.world, dt);
    this.spawnAsteroids(dt);
    this.resolveCollisions();
    if (playerAliveBefore && !this.player.vitalSigns.alive) {
      // do something, remove projectiles, show message, cool effect, whatever
    }
  }

  private resolveCollisions(): void {
    this.score += resolveAsteroidHits(this.world);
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
    this.processMenuInput();

    if (!this.player.vitalSigns.alive) {
      return;
    }

    this.processControlInput(dt);
  }

  private processMenuInput(): void {
    if (this.depressedKeys.has("KeyR")) {
      this.reset();
    }
  }

  private processControlInput(dt: number): void {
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
    this.renderHud(ctx);
  }

  renderHud(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "lightblue";

    if (this.player.vitalSigns.alive) {
      ctx.fillText(`Score: ${this.score}`, 4, this.height - 8);
    } else {
      ctx.fillText(`Game Over! Final score: ${this.score}`, 60, 60);
      ctx.fillText("Press R to restart", 60, 90);
    }
  }

  private renderProjectiles(ctx: CanvasRenderingContext2D) {
    ctx.strokeStyle = "white";
    this.world.each([Position, Projectile], (_, p) => {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 1, 1, 0, 0, 2 * Math.PI);
      ctx.closePath();
      ctx.stroke();
    });
  }

  private renderAsteroids(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "lightblue";
    this.world.each([Position, Radius, Shape, Asteroid], (_, p, r, s) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.beginPath();
      ctx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; ++i) {
        ctx.lineTo(s.points[i].x, s.points[i].y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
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
    ctx.fillStyle = this.player.vitalSigns.alive ? "blue" : "red";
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

  private reset(): Player {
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
