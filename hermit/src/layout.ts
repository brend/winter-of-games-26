import { CARD_SIZE, type Point } from "./geometry";

const STOCK_PILE_X = 7;
const WASTE_PILE_X = 27;
const FOUNDATION_PILE_X = 67;
const TOP_PILE_Y = 10;
const CELL_PILE_Y = 38;

export function stockPosition(): Point {
  return { x: STOCK_PILE_X, y: TOP_PILE_Y };
}

export function wastePosition(cardIndex: number = 0): Point {
  return { x: WASTE_PILE_X + cardIndex, y: TOP_PILE_Y + cardIndex };
}

export function cellPosition(
  pileIndex: number,
  cellPileCount: number,
  worldWidth: number,
  cardIndex: number = 0,
): Point {
  return {
    x: Math.round(
      ((pileIndex + 0.5) * worldWidth) / cellPileCount - CARD_SIZE.w / 2,
    ),
    y: CELL_PILE_Y + cardIndex * 8,
  };
}

export function draggedPosition(position: Point, cardIndex: number): Point {
  return {
    x: position.x,
    y: position.y + cardIndex * 8,
  };
}

export function foundationPosition(pileIndex: number): Point {
  return { x: FOUNDATION_PILE_X + pileIndex * 20, y: TOP_PILE_Y };
}

export function getPilePositions(
  cellPileCount: number,
  worldWidth: number,
): Point[] {
  const piles: Point[] = [];
  piles.push(stockPosition());
  piles.push(wastePosition());
  for (let i = 0; i < cellPileCount; ++i) {
    piles.push(cellPosition(i, cellPileCount, worldWidth));
  }
  for (let i = 0; i < 4; ++i) {
    piles.push(foundationPosition(i));
  }
  return piles;
}
