import { Position } from "./geometry";

const DRAW_STACK_X = 20;
const DRAW_STACK_Y = 20;
const REVEAL_STACK_X = 34;
const REVEAL_STACK_Y = 20;
const CELL_STACK_Y = 70;

export function stockPosition(cardIndex: number = 0): Position {
  return { x: DRAW_STACK_X + cardIndex, y: DRAW_STACK_Y + cardIndex };
}

export function wastePosition(cardIndex: number = 0): Position {
  return { x: REVEAL_STACK_X + cardIndex, y: REVEAL_STACK_Y + cardIndex };
}

export function cellPosition(
  stackIndex: number,
  cardIndex: number = 0,
): Position {
  return { x: (stackIndex + 1) * 20, y: CELL_STACK_Y + cardIndex };
}
