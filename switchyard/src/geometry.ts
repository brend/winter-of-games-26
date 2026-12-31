export const OBJECT_SIZE = 36;
export const OBJECT_SIZE_2 = OBJECT_SIZE / 2;
export const EPSILON = 1;
export const TRACK_WIDTH = 48;
export const TRACK_WIDTH_2 = TRACK_WIDTH / 2;
export const TRACK_WIDTH_4 = TRACK_WIDTH / 4;

export interface Point {
  x: number;
  y: number;
}

export function inside(a: Point, b: Point): boolean {
  return Math.hypot(b.x - a.x, b.y - a.y) <= OBJECT_SIZE_2;
}
