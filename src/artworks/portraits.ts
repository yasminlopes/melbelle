import type { Clothes, Doll } from '../characters/doll.ts';
import { HAIR } from '../characters/face.ts';
import { mix } from '../core/color.ts';
import { toArtwork } from './artwork.ts';
import { SIDES, WHITE } from './shapes.ts';

const GOLD = 0xe9b83f;
const SHADE = 0x8a4f35;
const SAME_COLOR = 27;
const STEP_BACK = 4;

export const TODDLER_OUTFITS: Clothes[] = [
  { dress: 0xf38f9c, tulle: 0xfcc0bd, sandals: 0xf38f9c, straps: WHITE },
  { dress: 0x9a63dd, tulle: 0xc9a6f5, sandals: 0xffd230, straps: WHITE },
  { dress: 0xff9233, tulle: 0xffdf6b, sandals: 0xe5383b, straps: WHITE },
  { dress: 0x2fb3ab, tulle: 0x86e0da, sandals: 0xf57fb5, straps: WHITE },
];

export const BALLERINA_OUTFITS: Clothes[] = [
  { veil: 0xf6a9d6, satin: 0xffe3f1, lace: WHITE, trim: GOLD, gems: 0xf06ba8, bodice: 0xee8f9c, tights: 0xffe3f1, shoes: 0xf06ba8 },
  { veil: 0x6ab4f5, satin: 0xd8efff, lace: WHITE, trim: GOLD, gems: 0x9a63dd, bodice: 0x3f87e8, tights: 0xd8efff, shoes: 0x3f87e8 },
  { veil: 0xb389f0, satin: 0xffe58a, lace: WHITE, trim: GOLD, gems: 0x3ccbc4, bodice: 0x8450cf, tights: 0xe0ccfa, shoes: 0x8450cf },
  { veil: 0x93d977, satin: 0xfff3b8, lace: WHITE, trim: GOLD, gems: 0xf57fb5, bodice: 0x489e3f, tights: 0xfff3b8, shoes: 0xf57fb5 },
];

const getDistance = (one: number, other: number) =>
  Math.hypot(...[16, 8, 0].map((shift) => ((one >> shift) & 255) - ((other >> shift) & 255)));

export function createPortrait(doll: Doll) {
  const front = new Map<string, { z: number; color: number }>();
  for (const { x, y, z, color } of doll.sketch()) {
    const key = `${x},${y}`;
    if (z > (front.get(key)?.z ?? -Infinity)) front.set(key, { z, color });
  }
  const getCell = (x: number, y: number) => front.get(`${x},${y}`);
  const spots = [...front.keys()].map((key) => key.split(',').map(Number));
  for (const [cx, cy] of spots) {
    for (const [dx, dy] of SIDES) {
      const [x, y] = [cx + dx, cy + dy];
      const around = SIDES.map(([sx, sy]) => getCell(x + sx, y + sy)).filter((cell) => cell !== undefined);
      if (!getCell(x, y) && around.length > 2) front.set(`${x},${y}`, around[0]);
    }
  }
  const left = Math.min(...spots.map(([x]) => x)) - 1;
  const right = Math.max(...spots.map(([x]) => x)) + 1;
  const bottom = Math.min(...spots.map(([, y]) => y)) - 1;
  const top = Math.max(...spots.map(([, y]) => y)) + 1;

  return (clothes: Clothes) => {
    const seen: number[] = [HAIR];
    const simplify = (color: number) => {
      const match = seen.find((other) => getDistance(other, color) < SAME_COLOR);
      if (match === undefined) seen.push(color);
      return match ?? color;
    };
    return toArtwork(right - left + 1, top - bottom + 1, (column, row) => {
      const [x, y] = [left + column, top - row];
      const cell = getCell(x, y);
      if (!cell) return SIDES.some(([dx, dy]) => getCell(x + dx, y + dy)) ? HAIR : null;
      const above = getCell(x, y + 1);
      const isShaded = above && above.color === cell.color && above.z - cell.z > STEP_BACK;
      const color = doll.tint(cell.color, clothes);
      return simplify(isShaded ? mix(color, SHADE, 0.25) : color);
    });
  };
}
