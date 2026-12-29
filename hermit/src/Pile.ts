import { Card } from "./Card";

export type PileId = string;

export interface ReadOnlyPile extends Iterable<Card> {
  id: PileId;
  readonly count: number;
  get(index: number): Card;
  top(): Card | undefined;
  contains(card: Card): boolean;
  copySuffix(cardIndex: number, id: PileId): ReadOnlyPile;
}

export class Pile implements ReadOnlyPile {
  private readonly cards: Card[];

  constructor(
    public readonly id: PileId,
    cards: Card[] = [],
  ) {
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

  top(): Card | undefined {
    return this.cards[this.cards.length - 1];
  }

  pop(): Card | undefined {
    return this.cards.pop();
  }

  *[Symbol.iterator](): Iterator<Card> {
    yield* this.cards;
  }

  remove(card: Card): void {
    const index = this.cards.indexOf(card);
    if (index >= 0) {
      this.cards.splice(index, 1);
    }
  }

  contains(card: Card): boolean {
    return this.cards.some((c) => c.suit === card.suit && c.rank === card.rank);
  }

  copySuffix(cardIndex: number, id: PileId): ReadOnlyPile {
    const cards: Card[] = [];

    for (let i = cardIndex; i < this.count; ++i) {
      cards.push(this.get(i));
    }

    return new Pile(id, cards);
  }
}
