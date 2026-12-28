import { Sprite, World, type Scene } from "@waldrumpus/orb";
import { Card } from "./Card";
import { cellPosition, stockPosition, wastePosition } from "./layout";
import { CARD_SIZE, Position, Size } from "./geometry";
import { Tableau } from "./Tableau";

export class GameScene implements Scene {
  private cards: Card[];
  private draggedCard?: Card;
  private dragOffset?: Size;
  private showDebugHints = false;
  private game: Tableau;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {
    const spritesheet = new Sprite("assets/cards.png", {
      columns: 13,
      rows: 4,
    });

    let i = 0;
    this.cards = Card.fullDeck().map(
      ({ suit, rank }) =>
        new Card(suit, rank, stockPosition(i++), { w: 11, h: 16 }, spritesheet),
    );

    this.game = new Tableau(this.cards);
  }

  update(dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    this.renderStackMarkers(ctx);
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
  }

  private renderStackMarkers(ctx: CanvasRenderingContext2D): void {
    const stacks: Position[] = [];
    stacks.push(wastePosition());
    for (let i = 0; i < this.game.cellStackCount; ++i) {
      stacks.push(cellPosition(i));
    }

    ctx.strokeStyle = "aliceblue";
    ctx.lineWidth = 0.5;
    for (const { x, y } of stacks) {
      ctx.strokeRect(x, y, CARD_SIZE.w, CARD_SIZE.h);
    }
  }

  onPointerDown(x: number, y: number, event: PointerEvent): void {
    this.beginDragging(x, y);
  }

  private beginDragging(x: number, y: number): void {
    const card = this.findCardAt(x, y);
    this.draggedCard = card;
    if (card) {
      this.dragOffset = { w: x - card.position.x, h: y - card.position.y };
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
