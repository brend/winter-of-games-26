import { Card, Rank } from "./Card";
import { Pile, PileId, ReadOnlyPile } from "./Pile";

const CELL_PILE_COUNT = 7;
const SUIT_COUNT = 4;

function makePiles(n: number, idPrefix: string): Pile[] {
  if (n < 0 || !Number.isSafeInteger(n)) {
    throw new Error("non-negative integer expected");
  }
  const piles: Pile[] = [];
  while (piles.length < n) {
    piles.push(new Pile(`${idPrefix}_${piles.length}`));
  }
  return piles;
}

export class Tableau {
  private readonly stockPile: Pile;
  private readonly wastePile: Pile;
  private readonly cellPiles: Pile[];
  private readonly foundationPiles: Pile[];

  constructor(deck: Card[]) {
    this.stockPile = new Pile("stock", deck);
    this.wastePile = new Pile("waste");
    this.cellPiles = makePiles(CELL_PILE_COUNT, "cell");
    this.foundationPiles = makePiles(SUIT_COUNT, "foundation");
    this.deal();
  }

  private deal(): void {
    for (let i = 0; i < CELL_PILE_COUNT; ++i) {
      const cellPile = this.cellPiles[i];
      while (cellPile.count < i + 1) {
        cellPile.push(this.stockPile.pop()!);
      }
    }
  }

  stock(): ReadOnlyPile {
    return this.stockPile;
  }

  waste(): ReadOnlyPile {
    return this.wastePile;
  }

  cell(index: number): ReadOnlyPile {
    if (
      index < 0 ||
      !Number.isSafeInteger(index) ||
      index > this.cellPiles.length
    ) {
      throw new Error("invalid index");
    }
    return this.cellPiles[index];
  }

  foundation(index: number): ReadOnlyPile {
    if (
      index < 0 ||
      !Number.isSafeInteger(index) ||
      index > this.foundationPiles.length
    ) {
      throw new Error("invalid index");
    }
    return this.foundationPiles[index];
  }

  get cellPileCount(): number {
    return CELL_PILE_COUNT;
  }

  moveCard(card: Card, source: PileId, destination: PileId): boolean {
    const sourcePile = this.getPile(source);
    const destinationPile = this.getPile(destination);
    if (sourcePile === undefined) {
      throw new Error("unknown source pile ID");
    }
    if (destinationPile === undefined) {
      throw new Error("unknown destination pile ID");
    }
    if (!this.moveIsLegal(card, sourcePile, destinationPile)) {
      return false;
    }
    sourcePile.remove(card);
    destinationPile.push(card);
    return true;
  }

  movePile(pile: ReadOnlyPile, source: PileId, destination: PileId): boolean {
    for (const card of pile) {
      if (!this.moveCard(card, source, destination)) {
        return false;
      }
    }
    return true;
  }

  private moveIsLegal(
    card: Card,
    source: ReadOnlyPile,
    destination: ReadOnlyPile,
  ): boolean {
    if (source.id === destination.id) {
      return false;
    }

    if (this.isCell(destination.id)) {
      // requirements
      // card color != destination top card color (what if empty?)
      if (destination.count > 0 && card.sameColor(destination.top()!)) {
        return false;
      }
      // card rank == destination top card rank - 1 (what if empty?)
      if (destination.count > 0 && card.rank !== destination.top()!.rank - 1) {
        return false;
      }
    }

    if (this.isFoundation(destination.id)) {
      // requirements
      // card suit == destination top card suit (what if empty?)
      if (destination.count > 0 && !card.sameColor(destination.top()!)) {
        return false;
      }
      // card rank == destination top card rank + 1 (what if empty?)
      const topCardRank = destination.top()?.rank ?? Rank.Ace - 1;
      if (card.rank !== topCardRank + 1) {
        return false;
      }
    }

    return true;
  }

  private isCell(id: PileId): boolean {
    return id.startsWith("cell_");
  }

  private isFoundation(id: PileId): boolean {
    return id.startsWith("foundation_");
  }

  private getPile(id: PileId): Pile | undefined {
    if (id === "stock") {
      return this.stockPile;
    }
    if (id === "waste") {
      return this.wastePile;
    }
    if (this.isCell(id)) {
      const index = Number(id.substring("cell_".length));
      return index >= 0 && index < this.cellPileCount
        ? this.cellPiles[index]
        : undefined;
    }
    if (this.isFoundation(id)) {
      const index = Number(id.substring("foundation_".length));
      return index >= 0 && index < 4 ? this.foundationPiles[index] : undefined;
    }
    return undefined;
  }

  unveilStockCard(): void {
    const card = this.stockPile.pop();
    if (card) {
      this.wastePile.push(card);
    } else {
      this.shuffleWasteBackIntoStock();
    }
  }

  private shuffleWasteBackIntoStock(): void {
    while (this.wastePile.count > 0) {
      this.stockPile.push(this.wastePile.pop()!);
    }
  }
}
