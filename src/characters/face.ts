import { mix } from '../core/color.ts';
import type { Voxels } from '../core/voxels.ts';

export const SKIN = 0xe3ab84;
export const HAIR = 0x2b1b17;
export const HAIR_SHINE = 0x5a3d33;
const BLUSH = 0xe58f86;
const LIPS = 0xc24b55;
const DARK = 0x2a1714;
const BROW = 0x5b3a2c;

export const isEar = (x: number, y: number, z: number) => Math.hypot((Math.abs(x) - 12.5) * 1.3, y + 2, (z - 1) * 1.2) < 2.6;

export const getHeadReach = (x: number, y: number, z: number) =>
  (Math.abs(x) / 12.5) ** 2.4 + (Math.abs(y) / 11.5) ** 2.4 + (Math.abs(z) / 11) ** 2.4;

export function drawFace(head: Voxels, hasGap: boolean) {
  for (const side of [-1, 1]) {
    for (let y = -3; y <= 1; y++) {
      for (let x = 3; x <= 6; x++) {
        const isCorner = (x === 3 || x === 6) && (y === -3 || y === 1);
        if (!isCorner) head.paintFront(x * side, y, DARK);
      }
    }
    const glint = side > 0 ? 5 : -4;
    for (const [x, y] of [
      [0, 0],
      [0, -1],
      [-1, 0],
    ])
      head.paintFront(glint + x, y, 0xffffff);
    for (const [x, y] of [
      [3, 5],
      [4, 5],
      [5, 4],
      [6, 3],
    ])
      head.paintFront(x * side, y, BROW);
    for (const [x, y] of [
      [7, -5],
      [8, -5],
      [9, -5],
      [7, -6],
      [8, -6],
    ])
      head.paintFront(x * side, y, mix(SKIN, BLUSH, 0.8));
    head.paintFront(4 * side, -5, LIPS);
  }
  head.paintFront(0, -3, mix(SKIN, 0x8a4f35, 0.25));
  for (let x = -3; x <= 3; x++) head.paintFront(x, -6, hasGap && (x === 0 || x === 1) ? DARK : 0xffffff);
  for (let x = -2; x <= 2; x++) head.paintFront(x, -7, Math.abs(x) === 2 ? LIPS : 0xe0697a);
  for (let x = -1; x <= 1; x++) head.paintFront(x, -8, LIPS);
}
