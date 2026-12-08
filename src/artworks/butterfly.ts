import { toArtwork } from './artwork.ts';
import { INK, PINK } from './shapes.ts';
import { WING, type Pixel } from './wing.ts';

export interface WingColors {
  upper: number;
  upperEdge: number;
  lower: number;
  lowerEdge: number;
  spots: number;
  dots: number;
  heart: number;
}

export const WINGS: WingColors[] = [
  { upper: 0xb389f0, upperEdge: 0x8450cf, lower: 0xf9a3cb, lowerEdge: 0xe8629f, spots: 0xffd230, dots: 0xffffff, heart: 0xe5383b },
  { upper: 0x6ab4f5, upperEdge: 0x2f74d0, lower: 0x86e0da, lowerEdge: 0x2fb3ab, spots: 0xfff3b8, dots: 0xff9233, heart: 0xf57fb5 },
  { upper: 0xffb054, upperEdge: 0xea7315, lower: 0xffdf6b, lowerEdge: 0xf2b51c, spots: 0xfff4e0, dots: 0xffffff, heart: 0xc93a3a },
  { upper: 0x93d977, upperEdge: 0x489e3f, lower: 0xd3ee85, lowerEdge: 0x93c23a, spots: 0xffffff, dots: 0xf57fb5, heart: 0x9a63dd },
  { upper: 0xff9fb9, upperEdge: 0xe0486f, lower: 0xc9a6f5, lowerEdge: 0x9a63dd, spots: 0x86e0da, dots: 0xffd230, heart: 0xffffff },
];

export function getWingColor({ x, y, region, isInk }: Pixel, colors: WingColors) {
  if (isInk || !region) return INK;
  if (region === 'heart') return colors.heart;
  if (region === 'upperDot' || region === 'lowerDot') return colors.dots;
  if (region === 'upperSpot' || region === 'lowerSpot') return colors.spots;
  if (region === 'upper') return x - y * 0.7 > 9 ? colors.upperEdge : colors.upper;
  return x * 0.8 + y > 37 ? colors.lowerEdge : colors.lower;
}

const BUTTERFLY_BODY = ['.kkkkkk.', 'kssssssk', 'kskssksk', 'kskssksk', 'kssssssk', 'ksppppsk', '.kkkkkk.'];

export function drawButterfly(scheme: number) {
  const colors = WINGS[scheme % WINGS.length];
  const wing = new Map(WING.map((pixel) => [pixel.x + pixel.y * 100, getWingColor(pixel, colors)]));
  return toArtwork(60, 44, (column, row) => {
    const [x, y] = [column - 30, row - 4];
    const letter = BUTTERFLY_BODY[y - 7]?.[x + 4];
    if (letter && letter !== '.') return letter === 'k' ? INK : letter === 's' ? 0xe3ab84 : PINK;
    if ((x === -1 || x === 0) && y > 12 && y < 32) return INK;
    if (y < 7 && y > 2 && (x === y - 8 || x === 7 - y)) return INK;
    return wing.get((x < 0 ? -x - 2 : x - 1) + y * 100) ?? null;
  });
}
