import { BLUSH, drawShapes, getEye, getOval, GOLD, INK, isBow, isHeart, isOval, isSmile, pick, PINK, WHITE } from './shapes.ts';

const BEARS = [
  { fur: 0xc98d5c, shade: 0xa96f43, muzzle: 0xf7dfc0, dress: 0xf57fb5, tutu: [0xffd3e6, 0xf9b4d4], shoes: 0xe0548f },
  { fur: 0xf3d5a8, shade: 0xdcb37c, muzzle: 0xfff6e6, dress: 0x9a63dd, tutu: [0xe0ccfa, 0xc9a6f5], shoes: 0x7741bd },
  { fur: 0x9c6b4e, shade: 0x7c5039, muzzle: 0xf0d3b3, dress: 0x2fb3ab, tutu: [0xc4f2ee, 0x86e0da], shoes: 0xff9233 },
];

export function drawBear(scheme: number) {
  const { fur, shade, muzzle, dress, tutu, shoes } = pick(BEARS, scheme);
  const middle = 29;
  const getSide = (x: number) => Math.abs(x - middle);
  return drawShapes(59, 76, [
    [(x, y) => isOval(getSide(x), y, 6, 64, 3.8, 10), (x, y) => (y > 67 ? shoes : (y === 62 || y === 65) && getSide(x) > 3 ? shoes : fur)],
    [(x, y) => isOval(getSide(x), y + getSide(x) * 0.35, 15, 48, 9.5, 3.8), (x) => (getSide(x) > 21 ? shade : fur)],
    [
      (x, y) => isOval(getSide(x), y, 0, 46, 10, 12),
      (x, y) => (y > 43 ? (isHeart(x, y, middle, 48, 2.6) ? GOLD : dress) : Math.abs(getSide(x) - 6) < 1.3 ? dress : fur),
    ],
    [
      (x, y) => isOval(getSide(x), y, 0, 56, 25 + Math.sin(x * 1.3), 5.8),
      (x, y) => (y > 59 - getSide(x) * 0.1 ? WHITE : tutu[Math.floor((getSide(x) + 1) / 3) % 2]),
    ],
    [(x, y) => isOval(getSide(x), y, 14, 12, 6, 6), (x, y) => (isOval(getSide(x), y, 14, 12.5, 3.2, 3.2) ? BLUSH : fur)],
    [
      (x, y) => isOval(getSide(x), y, 0, 24, 18, 14.5),
      (x, y) => {
        const side = getSide(x);
        const eye = getEye(x, y, middle, 8, 22);
        if (eye !== null) return eye;
        if (isOval(side, y, 13, 28, 2.6, 1.8)) return PINK;
        if (isOval(side, y, 0, 29, 7.2, 5.4))
          return side < 3 - (y - 26) && y >= 26 && y < 28 ? INK : isSmile(side, y, 30) || (side === 0 && y < 31 && y > 27) ? INK : muzzle;
        return getOval(side, y, 0, 23, 17.5, 14) > 0.94 && y > 26 ? shade : fur;
      },
    ],
    [(x, y) => isBow(x, y, middle, 8, 8), (x) => (getSide(x) < 2 ? shoes : getSide(x) === 5 ? WHITE : dress)],
  ]);
}
