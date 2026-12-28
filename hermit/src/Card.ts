export enum Suit {
  Hearts = "Hearts",
  Clubs = "Clubs",
  Diamonds = "Diamonds",
  Spades = "Spades",
}

export enum Rank {
  Ace = "Ace",
  Two = "Two",
  Three = "Three",
  Four = "Four",
  Five = "Five",
  Six = "Six",
  Seven = "Seven",
  Eight = "Eight",
  Nine = "Nine",
  Ten = "Ten",
  Jack = "Jack",
  Queen = "Queen",
  King = "King",
}

export class Card {
  constructor(
    public readonly suit: Suit,
    public readonly rank: Rank,
  ) {}

  toString(): string {
    return `${this.rank} of ${this.suit}`;
  }
}

export function fullDeck(): Card[] {
  const cards: { suit: Suit; rank: Rank }[] = [];
  for (const suit of Object.keys(Suit)) {
    for (const rank of Object.keys(Rank)) {
      cards.push({ suit: suit as Suit, rank: rank as Rank });
    }
  }
  return cards.map(({ suit, rank }) => new Card(suit, rank));
}
