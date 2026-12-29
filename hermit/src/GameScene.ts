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
import { Pile, PileId } from "./Pile";
import { shuffle } from "./shuffle";

interface DragData {
  card: Card;
  sourcePile: PileId;
  position: Point;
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
    const deck = fullDeck();
    shuffle(deck);
    this.tableau = new Tableau(deck);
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
    // TODO: Draw only a single card, reversed (and only if stock is not empty)
    for (const card of this.tableau.stock()) {
      this.renderCard(ctx, card, stockPosition());
    }

    for (const card of this.tableau.waste()) {
      this.renderCard(ctx, card, wastePosition());
    }

    for (
      let pileIndex = 0;
      pileIndex < this.tableau.cellPileCount;
      ++pileIndex
    ) {
      const cellPile = this.tableau.cell(pileIndex);
      let cardIndex = 0;
      for (const card of cellPile) {
        this.renderCard(
          ctx,
          card,
          cellPosition(
            pileIndex,
            this.tableau.cellPileCount,
            this.width,
            cardIndex++,
          ),
        );
      }
    }

    for (let pileIndex = 0; pileIndex < 4; ++pileIndex) {
      const foundationPile = this.tableau.foundation(pileIndex);
      for (const card of foundationPile) {
        this.renderCard(ctx, card, foundationPosition(pileIndex));
      }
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
    const spriteColumn = card.rank - 1;
    const spriteRow = Object.values(Suit).indexOf(card.suit);
    this.cardSprites.setFrame(spriteColumn, spriteRow);
    this.cardSprites.render(ctx, position);
  }

  onPointerDown(x: number, y: number, event: PointerEvent): void {
    this.beginDragging(x, y);
  }

  onPointerMove(x: number, y: number, event: PointerEvent): void {
    this.moveDraggedCard(x, y);
  }

  onPointerUp(x: number, y: number, event: PointerEvent): void {
    this.dropCard({ x, y });
  }

  private beginDragging(x: number, y: number): void {
    this.draggedCard = this.findCardAt(x, y);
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
    if (this.draggedCard === undefined) {
      return;
    }
    const { card, sourcePile } = this.draggedCard;
    const destinationPile = this.findPile(pointer);
    if (destinationPile) {
      this.tableau.moveCard(card, sourcePile, destinationPile);
    }
    this.draggedCard = undefined;
  }

  private findPile(position: Point): PileId | undefined {
    for (
      let pileIndex = 0;
      pileIndex < this.tableau.cellPileCount;
      ++pileIndex
    ) {
      if (
        inside(
          position,
          cellPosition(pileIndex, this.tableau.cellPileCount, this.width),
          CARD_SIZE,
        )
      ) {
        return this.tableau.cell(pileIndex).id;
      }
    }

    for (let pileIndex = 0; pileIndex < 4; ++pileIndex) {
      if (inside(position, foundationPosition(pileIndex), CARD_SIZE)) {
        return this.tableau.foundation(pileIndex).id;
      }
    }

    return undefined;
  }

  private findCardAt(x: number, y: number): DragData | undefined {
    // TODO: This should be the waste pile
    if (
      inside({ x, y }, stockPosition(), CARD_SIZE) &&
      this.tableau.stock().count > 0
    ) {
      const position = stockPosition();
      return {
        card: this.tableau.stock().top()!,
        sourcePile: this.tableau.stock().id,
        position,
        pointerOffset: { w: x - position.x, h: y - position.y },
      };
    }

    for (
      let pileIndex = 0;
      pileIndex < this.tableau.cellPileCount;
      ++pileIndex
    ) {
      const cellPile = this.tableau.cell(pileIndex);

      for (let cardIndex = cellPile.count - 1; cardIndex >= 0; --cardIndex) {
        const position = cellPosition(
          pileIndex,
          this.tableau.cellPileCount,
          this.width,
          cardIndex,
        );
        if (inside({ x, y }, position, CARD_SIZE)) {
          return {
            card: cellPile.get(cardIndex),
            sourcePile: cellPile.id,
            position,
            pointerOffset: { w: x - position.x, h: y - position.y },
          };
        }
      }
    }

    for (let pileIndex = 0; pileIndex < 4; ++pileIndex) {
      const foundationPile = this.tableau.foundation(pileIndex);
      const topCard = foundationPile.top();
      if (!topCard) {
        continue;
      }
      const position = foundationPosition(pileIndex);
      if (inside({ x, y }, position, CARD_SIZE)) {
        return {
          card: topCard,
          sourcePile: foundationPile.id,
          position,
          pointerOffset: { w: x - position.x, h: y - position.y },
        };
      }
    }
  }
}
