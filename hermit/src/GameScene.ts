import { Sprite, World, type Scene } from "@waldrumpus/orb";
import { Card } from "./Card";
import { Position, Size } from "./components";

export class GameScene implements Scene {
  private cards: Card[];
  private draggedCard?: Card;
  private dragOffset?: Size;
  private showDebugHints = false;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {
    const spritesheet = new Sprite(
      "assets/cards.png",
      { columns: 13, rows: 4 },
      12,
    );

    this.cards = Card.fullDeck().map(
      ({ suit, rank }) =>
        new Card(
          suit,
          rank,
          new Position(100, 100),
          new Size(11, 16),
          spritesheet,
        ),
    );
  }

  update(dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    for (const card of this.cards) {
      const p = card.position;
      card.render(ctx, p.x, p.y);
      if (this.showDebugHints) {
        const s = card.size;
        ctx.strokeStyle = "red";
        ctx.lineWidth = 0.3;
        ctx.strokeRect(p.x, p.y, s.w, s.h);
      }
    }

    ctx.fillStyle = "white";

    if (this.draggedCard) {
      ctx.fillText(`selected card: ${this.draggedCard}`, 4, 140);
    } else {
      ctx.fillText(`click on a card to select it`, 4, 140);
    }
  }

  onPointerDown(x: number, y: number, event: PointerEvent): void {
    this.beginDragging(x, y);
  }

  private beginDragging(x: number, y: number): void {
    const card = this.findCardAt(x, y);
    this.draggedCard = card;
    if (card) {
      this.dragOffset = new Size(x - card.position.x, y - card.position.y);
    }
  }

  onPointerMove(x: number, y: number, event: PointerEvent): void {
    const card = this.draggedCard;
    if (card) {
      this.moveCard(card, { x, y });
    }
  }

  private moveCard(card: Card, pointer: Position): void {
    card.position.x = pointer.x - this.dragOffset!.w;
    card.position.y = pointer.y - this.dragOffset!.h;
  }

  private dropCard(pointer: Position): void {
    this.draggedCard = undefined;
  }

  onPointerUp(x: number, y: number, event: PointerEvent): void {
    this.dropCard({ x, y });
  }

  private findCardAt(x: number, y: number): Card | undefined {
    return this.cards.find((card) => card.containsPoint(x, y));
  }
}
