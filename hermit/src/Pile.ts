import { Card } from "./Card";

export class Pile implements Iterable<Card> {
  private readonly cards: Card[];

  constructor(cards: Card[] = []) {
    this.cards = [...cards];
  }

  get count(): number {
    return this.cards.length;
  }

  push(card: Card): void {
    this.cards.push(card);
  }

  get(index: number): Card {
    if (index < 0 || !Number.isSafeInteger(index)) {
      throw new Error("expected non-negative integer");
    }
    if (index >= this.cards.length) {
      throw new Error("index out of bounds");
    }
    return this.cards[index];
  }

  *[Symbol.iterator](): Iterator<Card> {
    yield* this.cards;
  }
}
