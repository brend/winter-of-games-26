export type Position = {
  x: number;
  y: number;
};

export type Size = {
  w: number;
  h: number;
};

export const CARD_SIZE: Size = { w: 11, h: 16 };

export function inside(
  { x, y }: Position,
  { x: left, y: top }: Position,
  { w: width, h: height }: Size,
): boolean {
  return x >= left && x < left + width && y >= top && y < top + height;
}
