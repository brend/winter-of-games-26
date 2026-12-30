import { Sprite, type Scene } from "@waldrumpus/orb";
import { Card, fullDeck, Suit } from "./Card";
import {
  cellPosition,
  draggedPosition,
  foundationPosition,
  getPilePositions,
  stockPosition,
  wastePosition,
} from "./layout";
import { CARD_SIZE, inside, Point, Size } from "./geometry";
import { Tableau } from "./Tableau";
import { Pile, PileId, ReadOnlyPile } from "./Pile";
import { shuffle } from "./shuffle";
import { Colors } from "./colors";
import { Animation } from "./Animation";

interface DragData {
  pile: ReadOnlyPile;
  sourcePile: PileId;
  position: Point;
  pointerOffset: Size;
}

export class GameScene implements Scene {
  private draggedPile?: DragData;
  private tableau: Tableau;
  private readonly cardSprites: Sprite;
  private readonly emptySprite: Sprite;
  private readonly backSprite: Sprite;
  private animations: Animation[] = [];

  constructor(
    private readonly width: number,
    private readonly height: number,
  ) {
    this.cardSprites = new Sprite("assets/cards.png", {
      columns: 13,
      rows: 4,
    });
    this.emptySprite = new Sprite("assets/empty.png");
    this.backSprite = new Sprite("assets/back.png");
    const deck = fullDeck();
    shuffle(deck);
    this.tableau = new Tableau(deck);
  }

  update(dt: number): void {
    this.updateAnimations(dt);
  }

  private updateAnimations(dt: number): void {
    for (const animation of this.animations) {
      animation.update(dt);
    }
    this.animations = this.animations.filter(
      (animation) => !animation.isFinished,
    );
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.renderBackground(ctx);
    this.renderPileMarkers(ctx);
    this.renderPiles(ctx);
  }

  private renderBackground(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = Colors.Background;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private renderPileMarkers(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = "aliceblue";
    ctx.lineWidth = 0.5;
    for (const { x, y } of getPilePositions(
      this.tableau.cellPileCount,
      this.width,
    )) {
      this.emptySprite.render(ctx, x, y);
    }
  }

  private renderPiles(ctx: CanvasRenderingContext2D): void {
    if (this.tableau.stock().count > 0) {
      this.backSprite.render(ctx, stockPosition());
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
      const visibleCount =
        this.draggedPile?.sourcePile === cellPile.id
          ? cellPile.count - this.draggedPile.pile.count
          : cellPile.count;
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
          { showTopEdge: visibleCount > 1 },
        );
      }
    }

    for (let pileIndex = 0; pileIndex < 4; ++pileIndex) {
      const foundationPile = this.tableau.foundation(pileIndex);
      for (const card of foundationPile) {
        this.renderCard(ctx, card, foundationPosition(pileIndex));
      }
    }

    const dragPile = this.draggedPile?.pile;
    const dragPosition = this.draggedPile?.position;
    if (dragPile !== undefined && dragPosition !== undefined) {
      for (let cardIndex = 0; cardIndex < dragPile.count; ++cardIndex) {
        this.renderCard(
          ctx,
          dragPile.get(cardIndex),
          draggedPosition(dragPosition, cardIndex),
          { renderIfDragged: true, showTopEdge: dragPile.count > 1 },
        );
      }
    }
  }

  private renderCard(
    ctx: CanvasRenderingContext2D,
    card: Card,
    position: Point,
    {
      renderIfDragged = false,
      showTopEdge = false,
    }: { renderIfDragged?: boolean; showTopEdge?: boolean } = {},
  ): void {
    if (!renderIfDragged && this.draggedPile?.pile.contains(card)) {
      return;
    }
    const spriteColumn = card.rank - 1;
    const spriteRow = Object.values(Suit).indexOf(card.suit);
    this.cardSprites.setFrame(spriteColumn, spriteRow);
    this.cardSprites.render(ctx, position);
    if (showTopEdge && this.cardSprites.ready) {
      ctx.fillStyle = Colors.CardTopEdge;
      ctx.fillRect(position.x + 1, position.y, CARD_SIZE.w - 2, 1);
    }
  }

  onPointerDown(x: number, y: number): void {
    if (this.isInsideStock(x, y)) {
      this.unveilStockCard();
    } else {
      this.beginDragging(x, y);
    }
  }

  onPointerMove(x: number, y: number): void {
    this.moveDraggedCard(x, y);
  }

  onPointerUp(x: number, y: number): void {
    this.dropCard({ x, y });
  }

  private beginDragging(x: number, y: number): void {
    this.draggedPile = this.findCardAt(x, y);
  }

  private moveDraggedCard(pointerX: number, pointerY: number): void {
    const draggedCard = this.draggedPile;
    if (draggedCard === undefined) {
      return;
    }
    draggedCard.position.x = pointerX - draggedCard.pointerOffset.w;
    draggedCard.position.y = pointerY - draggedCard.pointerOffset.h;
  }

  private dropCard(pointer: Point): void {
    if (this.draggedPile === undefined) {
      return;
    }
    const { pile, sourcePile } = this.draggedPile;
    const destinationPile = this.findPileForDropping(pointer);
    if (destinationPile) {
      this.tableau.movePile(pile, sourcePile, destinationPile);
    }
    this.draggedPile = undefined;
  }

  private findPileForDropping(position: Point): PileId | undefined {
    for (
      let pileIndex = 0;
      pileIndex < this.tableau.cellPileCount;
      ++pileIndex
    ) {
      for (
        let cardIndex = 0;
        cardIndex <= this.tableau.cell(pileIndex).count;
        ++cardIndex
      ) {
        if (
          inside(
            position,
            cellPosition(
              pileIndex,
              this.tableau.cellPileCount,
              this.width,
              cardIndex,
            ),
            CARD_SIZE,
          )
        ) {
          return this.tableau.cell(pileIndex).id;
        }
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
    if (
      inside({ x, y }, wastePosition(), CARD_SIZE) &&
      this.tableau.waste().count > 0
    ) {
      const position = wastePosition();
      return {
        pile: new Pile("drag", [this.tableau.waste().top()!]),
        sourcePile: this.tableau.waste().id,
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
            pile: cellPile.copySuffix(cardIndex, "drag"),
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
          pile: new Pile("drag", [topCard]),
          sourcePile: foundationPile.id,
          position,
          pointerOffset: { w: x - position.x, h: y - position.y },
        };
      }
    }
  }

  private isInsideStock(x: number, y: number): boolean {
    return inside({ x, y }, stockPosition(), CARD_SIZE);
  }

  private unveilStockCard(): void {
    this.tableau.unveilStockCard();
  }
}
