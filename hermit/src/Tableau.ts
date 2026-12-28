import { Card } from "./Card";
import { Pile } from "./Pile";

const INTERMEDIATE_STACK_COUNT = 7;
const SUIT_COUNT = 4;

function makeStacks(n: number): Pile[] {
  if (n < 0 || !Number.isSafeInteger(n)) {
    throw new Error("non-negative integer expected");
  }
  const stacks: Pile[] = [];
  while (stacks.length < n) {
    stacks.push(new Pile());
  }
  return stacks;
}

export class Tableau {
  private readonly stock: Pile;
  private readonly waste: Pile;
  private readonly cells: Pile[];
  private readonly foundations: Pile[];

  constructor(deck: Card[]) {
    this.stock = deck;
    this.waste = new Pile();
    this.cells = makeStacks(INTERMEDIATE_STACK_COUNT);
    this.foundations = makeStacks(SUIT_COUNT);
  }

  get cellStackCount(): number {
    return INTERMEDIATE_STACK_COUNT;
  }
}
