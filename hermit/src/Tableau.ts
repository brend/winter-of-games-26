import { Card } from "./Card";
import { Stack } from "./Stack";

const INTERMEDIATE_STACK_COUNT = 7;
const SUIT_COUNT = 4;

function makeStacks(n: number): Stack[] {
  if (n < 0 || !Number.isSafeInteger(n)) {
    throw new Error("non-negative integer expected");
  }
  const stacks: Stack[] = [];
  while (stacks.length < n) {
    stacks.push(new Stack());
  }
  return stacks;
}

export class Tableau {
  private readonly stock: Stack;
  private readonly waste: Stack;
  private readonly cells: Stack[];
  private readonly foundations: Stack[];

  constructor(deck: Card[]) {
    this.stock = deck;
    this.waste = new Stack();
    this.cells = makeStacks(INTERMEDIATE_STACK_COUNT);
    this.foundations = makeStacks(SUIT_COUNT);
  }

  get cellStackCount(): number {
    return INTERMEDIATE_STACK_COUNT;
  }
}
