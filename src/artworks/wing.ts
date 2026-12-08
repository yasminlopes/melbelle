import { SIDES } from './shapes.ts';

export type Region = 'upper' | 'lower' | 'upperDot' | 'lowerDot' | 'upperSpot' | 'lowerSpot' | 'heart';

export interface Pixel {
  x: number;
  y: number;
  region: Region | null;
  isInk: boolean;
}

const REGIONS: Region[] = ['lower', 'upper', 'lowerSpot', 'lowerDot', 'upperSpot', 'upperDot', 'heart'];

const WIDTH = 27;
const HEIGHT = 36;
const HEART = ['.#.#.', '#####', '#####', '.###.', '..#..'];

function isInOval(x: number, y: number, [cx, cy]: number[], [ax, ay]: number[], length: number, width: number) {
  const along = ((x - cx) * ax + (y - cy) * ay) / length;
  const across = ((y - cy) * ax - (x - cx) * ay) / (width * (0.82 + along * 0.3));
  return along ** 2 + across ** 2 < 1;
}

function getRegion(x: number, y: number): Region | null {
  if (HEART[y - 7]?.[x - 11] === '#') return 'heart';
  if (Math.hypot(x - 21, y - 4) < 2.3) return 'upperDot';
  if (isInOval(x, y, [12.5, 9.5], [0.85, -0.53], 7.6, 6.2)) return 'upperSpot';
  if (isInOval(x, y, [12.5, 9.5], [0.85, -0.53], 14.5, 9)) return 'upper';
  if (Math.hypot(x - 14, y - 30) < 2.3) return 'lowerDot';
  if (isInOval(x, y, [8.5, 24], [0.77, 0.64], 5.4, 4.2)) return 'lowerSpot';
  if (isInOval(x, y, [9.5, 25], [0.77, 0.64], 12, 8)) return 'lower';
  return null;
}

const getRank = (x: number, y: number) => {
  const region = x < 0 ? null : getRegion(x, y);
  return region ? REGIONS.indexOf(region) : -1;
};

export const WING: Pixel[] = Array.from({ length: (WIDTH + 1) * (HEIGHT + 5) }, (_, index) => {
  const x = index % (WIDTH + 1);
  const y = Math.floor(index / (WIDTH + 1)) - 4;
  const rank = getRank(x, y);
  return { x, y, region: getRegion(x, y), isInk: SIDES.some(([dx, dy]) => getRank(x + dx, y + dy) > rank) };
}).filter(({ region, isInk }) => region || isInk);
