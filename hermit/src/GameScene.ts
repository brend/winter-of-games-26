import { Entity, Sprite, World, type Scene } from "@waldrumpus/orb";
import { createCard } from "./entitites";
import { Card } from "./cards";
import { Position, Size } from "./components";
import { inside } from "./geometry";

export class GameScene implements Scene {
  private draggedCard?: Entity;
  private dragOffset?: Size;
  private showDebugHints = false;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {
    for (const card of Card.all()) {
      createCard(
        this.world,
        card,
        Math.random() * width,
        Math.random() * height,
      );
    }
  }

  update(dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    this.world.each([Sprite, Position, Size], (_, sprite, p, s) => {
      sprite.render(ctx, p);
      if (this.showDebugHints) {
        ctx.strokeStyle = "red";
        ctx.lineWidth = 0.3;
        ctx.strokeRect(p.x, p.y, s.w, s.h);
      }
    });

    ctx.fillStyle = "white";

    if (this.draggedCard) {
      const card = this.world.get(this.draggedCard, Card);
      ctx.fillText(`selected card: ${card}`, 4, 140);
    } else {
      ctx.fillText(`click on a card to select it`, 4, 140);
    }
  }

  onPointerDown(x: number, y: number, event: PointerEvent): void {
    const card = this.findCardAt(x, y);
    this.draggedCard = card;
    if (card) {
      const position = this.world.get(card, Position)!;
      this.dragOffset = new Size(x - position.x, y - position.y);
    }
  }

  onPointerMove(x: number, y: number, event: PointerEvent): void {
    const card = this.draggedCard;
    if (card) {
      this.moveCard(card, { x, y });
    }
  }

  private moveCard(card: Entity, pointer: Position): void {
    const position = this.world.get(card, Position)!;
    position.x = pointer.x - this.dragOffset!.w;
    position.y = pointer.y - this.dragOffset!.h;
  }

  private dropCard(pointer: Position): void {
    this.draggedCard = undefined;
  }

  onPointerUp(x: number, y: number, event: PointerEvent): void {
    this.dropCard({ x, y });
  }

  private findCardAt(x: number, y: number): Entity | undefined {
    let card: Entity | undefined;
    this.world.each([Position, Size, Card], (e, p, s) => {
      if (inside({ x, y }, p, s)) {
        card = e;
        return World.BREAK;
      }
    });
    return card;
  }
}
