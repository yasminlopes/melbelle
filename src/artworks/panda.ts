import { BLUSH, drawShapes, getEye, getOval, INK, isBow, isHeart, isOval, isSmile, pick, PINK, WHITE } from './shapes.ts';

const PANDAS = [
  { dark: 0x5d5260, light: 0xffffff, shade: 0xe9e2ee, heart: 0xf0606b, bow: 0xf57fb5 },
  { dark: 0xb05a92, light: 0xfff2f9, shade: 0xf9d5e7, heart: 0xffd230, bow: 0x86e0da },
  { dark: 0x5a64b0, light: 0xf2f7ff, shade: 0xd2dff7, heart: 0xff9fb9, bow: 0xffd94a },
];

export function drawPanda(scheme: number) {
  const { dark, light, shade, heart, bow } = pick(PANDAS, scheme);
  const middle = 29;
  const getSide = (x: number) => Math.abs(x - middle);
  return drawShapes(59, 70, [
    [(x, y) => isOval(getSide(x), y, 15, 11, 6.5, 6.5), (x, y) => (isOval(getSide(x), y, 15, 12, 3, 3) ? BLUSH : dark)],
    [(x, y) => isOval(getSide(x), y, 0, 50, 16, 15), (x, y) => (isOval(getSide(x), y, 0, 49, 11, 11) ? light : shade)],
    [
      (x, y) => isOval(getSide(x), y, 13, 60, 8, 7),
      (x, y) => {
        const side = getSide(x);
        const isPad =
          isOval(side, y, 13, 62, 3.4, 2.6) ||
          [9, 13, 17].some((toe) => Math.abs(side - toe) < 1 && Math.abs(y - (toe === 13 ? 57 : 58)) < 1);
        return isPad ? BLUSH : dark;
      },
    ],
    [(x, y) => isHeart(x, y, middle, 49, 7), (x, y) => (isOval(x, y, 25, 46, 1.6, 1.6) ? WHITE : heart)],
    [(x, y) => isOval(getSide(x) - (y - 46) * 0.4, y, 12, 46, 5, 6.5), () => dark],
    [
      (x, y) => isOval(getSide(x), y, 0, 25, 21, 16),
      (x, y) => {
        const side = getSide(x);
        const eye = getEye(x, y, middle, 9, 25);
        if (eye !== null) return eye;
        if (isOval(side + (y - 25) * -0.3, y, 9.5, 25, 5.6, 6.8)) return dark;
        if (isOval(side, y, 16, 32, 2.6, 1.8)) return PINK;
        if (y >= 30 && y < 32 && side < 33 - y) return INK;
        if ((side === 0 && y === 32) || isSmile(side, y, 33)) return INK;
        return getOval(side, y, 0, 24, 20.5, 15.5) > 0.95 && y > 28 ? shade : light;
      },
    ],
    [(x, y) => isBow(x, y, 42, 11, 7), (x) => (Math.abs(x - 42) < 2 ? heart : Math.abs(x - 42) === 4 ? WHITE : bow)],
  ]);
}
