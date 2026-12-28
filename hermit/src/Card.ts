import { Sprite } from "@waldrumpus/orb";
import { Position, Size } from "./components";
import { inside } from "./geometry";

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
  private readonly spriteRow: number;
  private readonly spriteColumn: number;

  constructor(
    public readonly suit: Suit,
    public readonly rank: Rank,
    public readonly position: Position,
    public readonly size: Size,
    private readonly spritesheet: Sprite,
  ) {
    this.spriteColumn = Object.values(Rank).indexOf(this.rank);
    this.spriteRow = Object.values(Suit).indexOf(this.suit);
  }

  containsPoint(x: number, y: number): boolean {
    return inside({ x, y }, this.position, this.size);
  }

  toString(): string {
    return `${this.rank} of ${this.suit}`;
  }

  render(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    this.spritesheet.setFrame(this.spriteColumn, this.spriteRow);
    this.spritesheet.render(ctx, x, y);
  }

  static fullDeck(): { suit: Suit; rank: Rank }[] {
    const cards: { suit: Suit; rank: Rank }[] = [];
    for (const suit of Object.keys(Suit)) {
      for (const rank of Object.keys(Rank)) {
        cards.push({ suit: suit as Suit, rank: rank as Rank });
      }
    }
    return cards;
  }
}
