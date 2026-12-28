import { Position } from "./geometry";

const STOCK_PILE_X = 20;
const STOCK_PILE_Y = 20;
const WASTE_PILE_X = 34;
const WASTE_PILE_Y = 20;
const CELL_PILE_Y = 70;
const FOUNDATION_PILE_X = 180;
const FOUNDATION_PILE_Y = 20;

export function stockPosition(cardIndex: number = 0): Position {
  return { x: STOCK_PILE_X + cardIndex, y: STOCK_PILE_Y + cardIndex };
}

export function wastePosition(cardIndex: number = 0): Position {
  return { x: WASTE_PILE_X + cardIndex, y: WASTE_PILE_Y + cardIndex };
}

export function cellPosition(
  pileIndex: number,
  cardIndex: number = 0,
): Position {
  return { x: (pileIndex + 1) * 20, y: CELL_PILE_Y + cardIndex };
}

export function foundationPosition(pileIndex: number): Position {
  return { x: FOUNDATION_PILE_X + (pileIndex + 1) * 20, y: FOUNDATION_PILE_Y };
}
