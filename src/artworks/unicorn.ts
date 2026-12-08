import { BLUSH, drawShapes, getEye, GOLD, INK, isOval, isSmile, pick, PINK, type Paint } from './shapes.ts';

const AMBER = 0xf2a51c;

const UNICORNS = [
  { coat: 0xfff6fb, shade: 0xf3d9ea, muzzle: 0xffd3e4, hoof: 0xc9a6f5, mane: [0xf57fb5, 0xffd94a, 0x7fd6f5, 0xb389f0] },
  { coat: 0xe6f6ff, shade: 0xc3e2f5, muzzle: 0xffe3f1, hoof: 0x3f87e8, mane: [0x9a63dd, 0xf57fb5, 0x62b4f5, 0x86e0da] },
  { coat: 0xfff3d6, shade: 0xf3dcae, muzzle: 0xffd9c2, hoof: 0xe5674b, mane: [0xff9233, 0xffd94a, 0xf0606b, 0xf9a3cb] },
];

export function drawUnicorn(scheme: number) {
  const { coat, shade, muzzle, hoof, mane } = pick(UNICORNS, scheme);
  const middle = 29;
  const getSide = (x: number) => Math.abs(x - middle);
  const paintMane: Paint = (x, y) => mane[Math.floor((y + getSide(x) * 0.6) / 4) % mane.length];
  return drawShapes(62, 72, [
    [(x, y) => isOval(x, y, 47, 54, 8, 10) || isOval(x, y, 53, 43, 5.5, 8), (x, y) => mane[Math.floor((x + y * 0.5) / 4) % mane.length]],
    [(x, y) => isOval(getSide(x), y, 14, 32, 8.5, 14), paintMane],
    [(x, y) => isOval(getSide(x), y, 0, 54, 13.5, 13), (x, y) => (isOval(getSide(x), y, 0, 53, 8, 9) ? coat : shade)],
    [(x, y) => isOval(getSide(x), y, 7, 62, 5.2, 7), (_, y) => (y > 63 ? hoof : coat)],
    [
      (x, y) => y > 7 && y < 24 && Math.abs(getSide(x) - 12.5) < (y - 7) * 0.42,
      (x, y) => (y > 10 && Math.abs(getSide(x) - 12.5) < (y - 10) * 0.28 ? BLUSH : coat),
    ],
    [
      (x, y) => isOval(getSide(x), y, 0, 29, 16.5, 14.5),
      (x, y) => {
        const side = getSide(x);
        const eye = getEye(x, y, middle, 8, 28);
        if (eye !== null) return eye;
        if ((side === 12 && y === 24) || (side === 13 && y === 23) || (side === 12 && y === 27) || (side === 13 && y === 26)) return INK;
        if (isOval(side, y, 13, 34, 2.4, 1.7)) return PINK;
        return coat;
      },
    ],
    [
      (x, y) => isOval(getSide(x), y, 0, 38, 10, 6),
      (x, y) => (getSide(x) === 4 && (y === 36 || y === 37) ? INK : isSmile(getSide(x), y, 40) ? INK : muzzle),
    ],
    [
      (x, y) => isOval(x, y, 23, 16, 7, 4.8) || isOval(x, y, 35, 16, 7, 4.8) || isOval(x, y, 29, 18, 3.6, 5),
      (x) => mane[Math.floor((x - 14) / 4) % mane.length],
    ],
    [(x, y) => y > 0 && y < 17 && getSide(x) < 0.6 + y * 0.22, (x, y) => (Math.floor((y * 2 + x) / 5) % 2 ? GOLD : AMBER)],
  ]);
}
