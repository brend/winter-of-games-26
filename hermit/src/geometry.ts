import { Position, Size } from "./components";

export const CARD_SIZE = new Size(11, 16);

export function inside(
  { x, y }: Position,
  { x: left, y: top }: Position,
  { w: width, h: height }: Size,
): boolean {
  return x >= left && x < left + width && y >= top && y < top + height;
}
