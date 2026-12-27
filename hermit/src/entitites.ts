import { Entity, Sprite, World } from "@waldrumpus/orb";
import { Position, Size } from "./components";
import { Suit, type Card } from "./cards";

export function createCard(
  world: World,
  card: Card,
  x: number,
  y: number,
): Entity {
  return world.create(card, sprite(card), new Position(x, y), new Size(11, 16));
}

function sprite(card: Card): Sprite {
  switch (card.suit) {
    case Suit.Clubs:
      return new Sprite("assets/clubs.png");
    default:
      return new Sprite("assets/hearts.png");
  }
}
