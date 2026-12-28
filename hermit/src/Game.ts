import { Card } from "./cards";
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

export class Game {
  private readonly drawStack: Stack;
  private readonly revealStack: Stack;
  private readonly intermediateStacks: Stack[];
  private readonly goalStacks: Stack[];

  constructor(deck: Card[]) {
    this.drawStack = deck;
    this.revealStack = new Stack();
    this.intermediateStacks = makeStacks(INTERMEDIATE_STACK_COUNT);
    this.goalStacks = makeStacks(SUIT_COUNT);
  }
}
