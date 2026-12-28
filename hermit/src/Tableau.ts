import { Card } from "./Card";
import { Pile } from "./Pile";

const CELL_PILE_COUNT = 7;
const SUIT_COUNT = 4;

function makePiles(n: number): Pile[] {
  if (n < 0 || !Number.isSafeInteger(n)) {
    throw new Error("non-negative integer expected");
  }
  const piles: Pile[] = [];
  while (piles.length < n) {
    piles.push(new Pile());
  }
  return piles;
}

export class Tableau {
  public readonly stock: Pile;
  private readonly waste: Pile;
  private readonly cells: Pile[];
  private readonly foundations: Pile[];

  constructor(deck: Card[]) {
    this.stock = new Pile(deck);
    this.waste = new Pile();
    this.cells = makePiles(CELL_PILE_COUNT);
    this.foundations = makePiles(SUIT_COUNT);
  }

  get cellPileCount(): number {
    return CELL_PILE_COUNT;
  }
}
