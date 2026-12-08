import { createRandom, mix } from '../core/color.ts';
import { createVoxels, fillBox } from '../core/voxels.ts';

const WHITE = 0xffffff;
const RAINBOW = [0xf0606b, 0xff9f45, 0xffd94a, 0x7ed069, 0x62b4f5, 0xb389f0];

export function buildTree([dark, light]: [number, number], seed: number) {
  const random = createRandom(seed);
  const crowns = [
    [0, 24, 0, 9],
    [-6, 20, 2, 6],
    [6.5, 21, -1, 6],
    [1, 20, 5.5, 5.5],
  ];
  const tree = createVoxels();
  fillBox([2, 18, 2], (x, y, z) => (y >= 0 && Math.hypot(x, z) < 1.9 ? mix(0x7a4f35, 0x9a6a48, random()) : null), tree);
  for (const [cx, cy, cz, radius] of crowns) {
    const reach = Math.ceil(radius);
    for (let x = -reach; x <= reach; x++) {
      for (let y = -reach; y <= reach; y++) {
        for (let z = -reach; z <= reach; z++) {
          const isInside = Math.hypot(x, y * 1.15, z) < radius - random() * 0.8;
          if (isInside) tree.set(Math.round(cx + x), cy + y, Math.round(cz + z), mix(dark, light, random() * 0.7 + (y / radius) * 0.4));
        }
      }
    }
  }
  return tree.toSolid();
}

export function buildHouse() {
  const getWall = (x: number, y: number, z: number) => {
    const side = Math.abs(x);
    if (z === 9 && side < 3 && y < 9) return x === 1 && y === 4 ? 0xffd230 : side === 2 || y === 8 ? WHITE : 0x8450cf;
    if (z === 9 && Math.abs(side - 7) < 3 && y > 3 && y < 10) {
      const isFrame = Math.abs(side - 7) === 2 || side === 7 || y === 4 || y === 9;
      return isFrame ? WHITE : 0x9fdcf5;
    }
    if (z === 9 && Math.hypot(x, y - 17) < 2.5) return Math.hypot(x, y - 17) < 1.5 ? 0x9fdcf5 : WHITE;
    return y % 3 === 0 ? 0xf7a8c4 : 0xfcbdd3;
  };
  return fillBox([15, 30, 12], (x, y, z) => {
    if (y < 0) return null;
    const side = Math.abs(x);
    const roof = 26 - side * 0.95;
    if (side < 15 && Math.abs(z) < 12 && y > 11 && y <= roof && y > roof - 2.5) return (y + (z >> 1)) % 3 === 0 ? 0xd9483f : 0xee6a5c;
    if (x > 5 && x < 9 && z > -6 && z < -2 && y > 15 && y < 27) return y > 24 ? WHITE : 0xb07a4f;
    if (side < 12 && Math.abs(z) < 10 && y < roof - 1) return side > 9 || Math.abs(z) > 7 ? getWall(x, y, z) : null;
    return null;
  }).toSolid();
}

export const buildMushroom = (cap: number) =>
  fillBox([9, 17, 9], (x, y, z) => {
    if (y < 0) return null;
    const angle = Math.atan2(z, x);
    const height = (y - 8) / 8;
    if (height >= 0 && Math.hypot(x / 8.5, height, z / 8.5) < 1) {
      const isDot = Math.hypot(Math.sin(angle * 2.5 + (y > 12 ? 1.5 : 0)) * 5, (y % 5) - 2) < 2.4;
      return y === 8 ? 0xfff0d9 : isDot ? WHITE : cap;
    }
    return y < 8 && Math.hypot(x, z) < 3.6 ? 0xfff0d9 : null;
  }).toSolid();

export const buildRainbow = () =>
  fillBox([25, 25, 1], (x, y, z) => {
    if (y < 0 || z < 0) return null;
    const band = Math.floor((24.7 - Math.hypot(x, y)) / 1.25);
    return RAINBOW[band] ?? null;
  }).toSolid();

export function buildDuck() {
  const duck = fillBox([4, 8, 6], (x, y, z) => {
    if (y < 0) return null;
    if (Math.hypot(x, y - 5.5, z - 3) < 2.7) return 0xffdf4a;
    if (y === 5 && z === 6 && Math.abs(x) < 2) return 0xff9233;
    if (Math.hypot(x / 3.6, (y - 1) / 2.8, (z + 0.5) / 5) < 1) return Math.abs(x) === 3 ? 0xf2b51c : 0xffdf4a;
    return z === -5 && y === 3 && Math.abs(x) < 2 ? 0xf2b51c : null;
  });
  for (const x of [-2, 2]) duck.set(x, 6, 5, 0x3a232e);
  return duck.toSolid();
}

export const buildLily = () =>
  fillBox([6, 3, 6], (x, y, z) => {
    if (y === 0 && Math.hypot(x, z) < 5.6 && !(x > 0 && Math.abs(z) < x * 0.4)) return (x + z) % 4 === 0 ? 0x74c26a : 0x57a84f;
    if (y > 0 && Math.hypot(x + 1, z) < 3 - y * 0.7) return y === 2 ? 0xffd94a : 0xf9a3cb;
    return null;
  }).toSolid();
