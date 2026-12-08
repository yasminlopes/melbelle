import { toArtwork } from './artwork.ts';
import { getOval, INK, PINK, SIDES, WHITE } from './shapes.ts';

export interface Coat {
  main: number;
  stripe: number;
  belly: number;
  shade: number;
  eyes: number;
}

export const COATS: Coat[] = [
  { main: 0xf5a24b, stripe: 0xd9772a, belly: 0xfff0d9, shade: 0xf0cda6, eyes: 0x57b84f },
  { main: 0xa9b0bd, stripe: 0x7b8394, belly: 0xffffff, shade: 0xdde2ea, eyes: 0x3f87e8 },
  { main: 0x5d5260, stripe: 0x3d3442, belly: 0xf4eef2, shade: 0xd3c6cf, eyes: 0xffd230 },
  { main: 0xfdf6ec, stripe: 0xf0a860, belly: 0xffffff, shade: 0xecdccb, eyes: 0x3ccbc4 },
];

const LAYERS = ['cushion', 'tail', 'body', 'paws', 'ears', 'head', 'bow'] as const;
type Layer = (typeof LAYERS)[number];

function getCatLayer(x: number, y: number): Layer | null {
  const side = Math.abs(x - 28);
  const bowHeight = 1.4 + side * 0.5;
  if (side < 8.5 && Math.abs(y - 36) < bowHeight + 0.6) return 'bow';
  if (getOval(side, y, 0, 21, 18, 14) < 1) return 'head';
  if (y < 18 && y > 2 && side > 13.5 - (y - 2) * 0.75 && side < 14.5 + (y - 2) * 0.2) return 'ears';
  if (getOval(side, y, 6, 58, 5.5, 4) < 1) return 'paws';
  if (getOval(side, y, 0, 47, 14, 14) < 1) return 'body';
  const ring = Math.hypot(x - 43, y - 47);
  if (ring > 5 && ring < 10.5 && (x > 41 || y > 47)) return 'tail';
  return getOval(side, y, 0, 60, 27, 6.5) < 1 ? 'cushion' : null;
}

const getCatRank = (x: number, y: number) => {
  const layer = getCatLayer(x, y);
  return layer ? LAYERS.indexOf(layer) : -1;
};

function getCatFace(x: number, y: number, { main, stripe, belly, shade, eyes }: Coat) {
  const side = Math.abs(x - 28);
  const eye = getOval(side, y, 8, 22, 3.9, 4.7);
  if (eye < 1) {
    if ((x === 18 || x === 19 || x === 34 || x === 35) && (y === 19 || y === 20)) return WHITE;
    if (eye > 0.78 || getOval(side, y, 8, 22, 1.5, 3) < 1) return INK;
    return eyes;
  }
  if (y >= 25 && y <= 26 && side < 28 - y) return PINK;
  if (((y === 27 || y === 28) && side === 0) || (y === 29 && side > 0 && side < 3) || (y === 28 && side === 3)) return INK;
  if (getOval(side, y, 0, 28.5, 8, 5) < 1) return getOval(side, y, 0, 27.5, 7.5, 4.6) < 1 ? belly : shade;
  if (getOval(side, y, 13, 27.5, 2.4, 1.6) < 1) return PINK;
  if (y < 14 && (side < 1.5 || (side > 3.5 && side < 6.5 && y < 13))) return stripe;
  if (side > 14 && (y === 20 || y === 21 || y === 24)) return stripe;
  return getOval(side, y, 0, 19.5, 17.5, 13.5) > 0.95 && y > 21 ? stripe : main;
}

export function drawCat(scheme: number) {
  const coat = COATS[scheme % COATS.length];
  const { main, stripe, belly, shade } = coat;
  return toArtwork(58, 69, (x, y) => {
    const layer = getCatLayer(x, y);
    const rank = getCatRank(x, y);
    if (SIDES.some(([dx, dy]) => getCatRank(x + dx, y + dy) > rank)) return INK;
    const side = Math.abs(x - 28);
    if (!layer) return null;
    if (layer === 'head') return getCatFace(x, y, coat);
    if (layer === 'ears') return y > 6 && side > 14 - (y - 5) * 0.6 && side < 14.6 ? PINK : main;
    if (layer === 'bow') return side < 2 ? 0xc9487f : Math.round(side + y) % 4 === 0 ? WHITE : PINK;
    if (layer === 'paws') return (side === 4 || side === 8) && y > 58 ? INK : belly;
    if (layer === 'tail') return y < 42 ? belly : Math.round(Math.atan2(y - 47, x - 43) * 5) % 3 === 0 ? stripe : main;
    if (layer === 'cushion') return Math.floor((x + y) / 4) % 2 ? 0x9a63dd : 0xc9a6f5;
    const chest = getOval(side, y, 0, 46, 7, 10);
    if (chest < 1) return chest > 0.8 ? shade : belly;
    return side > 9 && y % 5 < 2 ? stripe : main;
  });
}
