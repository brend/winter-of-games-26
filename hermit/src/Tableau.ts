import { Card } from "./Card";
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

  moveCard(card: Card, sourcePile: PileId, destinationPile: PileId): void {
    const pileA = this.getPile(sourcePile);
    const pileB = this.getPile(destinationPile);
    if (pileA === undefined || pileB === undefined) {
      return;
    }
    // TODO: check if move is legal
    console.log("I'm doing it", pileA, pileB);
    pileA.remove(card);
    pileB.push(card);
    console.log("I did it", pileA, pileB);
  }

  private getPile(id: PileId): Pile | undefined {
    if (id === "stock") {
      return this.stockPile;
    }
    if (id === "waste") {
      return this.wastePile;
    }
    if (id.startsWith("cell_")) {
      const index = Number(id.substring("cell_".length));
      return index >= 0 && index < this.cellPileCount
        ? this.cellPiles[index]
        : undefined;
    }
    if (id.startsWith("foundation_")) {
      const index = Number(id.substring("foundation_".length));
      return index >= 0 && index < 4 ? this.foundationPiles[index] : undefined;
    }
    return undefined;
  }
}
