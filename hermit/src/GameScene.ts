import { Sprite, World, type Scene } from "@waldrumpus/orb";
import { Card, fullDeck, Rank, Suit } from "./Card";
import {
  cellPosition,
  foundationPosition,
  getPilePositions,
  stockPosition,
  wastePosition,
} from "./layout";
import { CARD_SIZE, inside, Point, Size } from "./geometry";
import { Tableau } from "./Tableau";

interface DragData {
  card: Card;
  position: Point;
  originalPosition: Point;
  pointerOffset: Size;
}

export class GameScene implements Scene {
  private draggedCard?: DragData;
  private tableau: Tableau;
  private cardSprites: Sprite;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {
    this.cardSprites = new Sprite("assets/cards.png", {
      columns: 13,
      rows: 4,
    });
    this.tableau = new Tableau(fullDeck());
  }

  update(dt: number): void {}

  render(ctx: CanvasRenderingContext2D): void {
    this.renderPileMarkers(ctx);
    this.renderPiles(ctx);
    this.renderDraggedCard(ctx);
  }

  private renderDraggedCard(ctx: CanvasRenderingContext2D): void {
    if (this.draggedCard) {
      this.renderCard(
        ctx,
        this.draggedCard.card,
        this.draggedCard.position,
        true,
      );
    }
  }

  private renderPileMarkers(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = "aliceblue";
    ctx.lineWidth = 0.5;
    for (const { x, y } of getPilePositions(
      this.tableau.cellPileCount,
      this.width,
    )) {
      ctx.strokeRect(x, y, CARD_SIZE.w, CARD_SIZE.h);
    }
  }

  private renderPiles(ctx: CanvasRenderingContext2D): void {
    for (const card of this.tableau.stock) {
      this.renderCard(ctx, card, stockPosition());
    }
  }

  private renderCard(
    ctx: CanvasRenderingContext2D,
    card: Card,
    position: Point,
    renderIfDragged = false,
  ): void {
    if (card === this.draggedCard?.card && !renderIfDragged) {
      return;
    }
    const spriteColumn = Object.values(Rank).indexOf(card.rank);
    const spriteRow = Object.values(Suit).indexOf(card.suit);
    this.cardSprites.setFrame(spriteColumn, spriteRow);
    this.cardSprites.render(ctx, position);
  }

  onPointerDown(x: number, y: number, event: PointerEvent): void {
    this.beginDragging(x, y);
  }

  private beginDragging(x: number, y: number): void {
    console.log("looking for a card to drag");
    this.draggedCard = this.findCardAt(x, y);
    console.log("begin", this.draggedCard);
  }

  onPointerMove(x: number, y: number, event: PointerEvent): void {
    this.moveDraggedCard(x, y);
  }

  private moveDraggedCard(pointerX: number, pointerY: number): void {
    const draggedCard = this.draggedCard;
    if (draggedCard === undefined) {
      return;
    }
    draggedCard.position.x = pointerX - draggedCard.pointerOffset.w;
    draggedCard.position.y = pointerY - draggedCard.pointerOffset.h;
  }

  private dropCard(pointer: Point): void {
    this.draggedCard = undefined;
  }

  onPointerUp(x: number, y: number, event: PointerEvent): void {
    this.dropCard({ x, y });
  }

  private findCardAt(x: number, y: number): DragData | undefined {
    for (let i = this.tableau.stock.count - 1; i >= 0; --i) {
      const position = stockPosition();
      if (inside({ x, y }, position, CARD_SIZE)) {
        return {
          card: this.tableau.stock.get(i),
          position,
          originalPosition: position,
          pointerOffset: { w: x - position.x, h: y - position.y },
        };
      }
    }
  }
}
