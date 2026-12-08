import { toArtwork } from './artwork.ts';

export type Paint = (x: number, y: number) => number;
type Shape = [isInside: (x: number, y: number) => boolean, paint: Paint];

export const INK = 0x4a2c3a;
export const WHITE = 0xffffff;
export const PINK = 0xf57fb5;
export const BLUSH = 0xf9a3cb;
export const GOLD = 0xffd230;
export const SIDES = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export const pick = <Item>(items: Item[], scheme: number) => items[scheme % items.length];
export const getOval = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => Math.hypot((x - cx) / rx, (y - cy) / ry);
export const isOval = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => getOval(x, y, cx, cy, rx, ry) < 1;
export const isBow = (x: number, y: number, cx: number, cy: number, size: number) =>
  Math.abs(x - cx) < size && Math.abs(y - cy) < 1.2 + Math.abs(x - cx) * 0.5;

export function isHeart(x: number, y: number, cx: number, cy: number, size: number) {
  const [a, b] = [(x - cx) / size, (cy - y) / size];
  return (a ** 2 + b ** 2 - 1) ** 3 - a ** 2 * b ** 3 < 0;
}

export function drawShapes(width: number, height: number, shapes: Shape[]) {
  const getRank = (x: number, y: number) => shapes.findLastIndex(([isInside]) => isInside(x, y));
  return toArtwork(width, height, (x, y) => {
    const rank = getRank(x, y);
    if (SIDES.some(([dx, dy]) => getRank(x + dx, y + dy) > rank)) return INK;
    return rank < 0 ? null : shapes[rank][1](x, y);
  });
}

export function getEye(x: number, y: number, middle: number, gap: number, top: number) {
  const left = x < middle ? middle - gap : middle + gap;
  if (!isOval(x, y, left, top, 3.6, 4.6)) return null;
  const [dx, dy] = [x - left, y - top];
  const isGlint = (dx <= 0 && dx >= -1 && dy <= -1 && dy >= -3) || (dx === 1 && dy === 2);
  return isGlint ? WHITE : INK;
}

export const isSmile = (side: number, y: number, top: number) => (side < 2 && y === top + 1) || (side === 2 && y === top);
