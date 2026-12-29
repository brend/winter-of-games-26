export enum Suit {
  Hearts = "Hearts",
  Clubs = "Clubs",
  Diamonds = "Diamonds",
  Spades = "Spades",
}

export enum Rank {
  Ace = 1,
  Two = 2,
  Three = 3,
  Four = 4,
  Five = 5,
  Six = 6,
  Seven = 7,
  Eight = 8,
  Nine = 9,
  Ten = 10,
  Jack = 11,
  Queen = 12,
  King = 13,
}

export enum Color {
  Red,
  Black,
}

export class Card {
  constructor(
    public readonly suit: Suit,
    public readonly rank: Rank,
  ) {}

  toString(): string {
    return `${this.rank} of ${this.suit}`;
  }

  get color(): Color {
    switch (this.suit) {
      case Suit.Hearts:
      case Suit.Diamonds:
        return Color.Red;
      default:
        return Color.Black;
    }
  }

  sameColor(other: Card): boolean {
    return this.color === other.color;
  }
}

export function fullDeck(): Card[] {
  const cards: { suit: Suit; rank: Rank }[] = [];
  for (const suit of Object.keys(Suit)) {
    for (let rank = Rank.Ace; rank <= Rank.King; ++rank) {
      cards.push({ suit: suit as Suit, rank });
    }
  }
  return cards.map(({ suit, rank }) => new Card(suit, rank));
}
