import { Position } from "./components";

const DRAW_STACK_X = 20;
const DRAW_STACK_Y = 20;
const REVEAL_STACK_X = 30;
const REVEAL_STACK_Y = 20;

export function drawStackPosition(cardIndex: number = 0): Position {
  return new Position(DRAW_STACK_X + cardIndex, DRAW_STACK_Y + cardIndex);
}

export function revealStackPosition(cardIndex: number = 0): Position {
  return new Position(REVEAL_STACK_X + cardIndex, REVEAL_STACK_Y + cardIndex);
}
