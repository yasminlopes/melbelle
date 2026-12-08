import { drawShapes, getEye, isBow, isHeart, isOval, isSmile, pick, PINK, WHITE, type Paint } from './shapes.ts';

const DOLLS = [
  { skin: 0xf0bd97, hair: 0xd9663a, shine: 0xf08a55, dress: 0x62b4f5, trim: 0xffd94a, sock: 0xf57fb5, bow: 0xf0606b },
  { skin: 0x9c6444, hair: 0x4a3030, shine: 0x74504a, dress: 0xffd230, trim: 0xf57fb5, sock: 0x3ccbc4, bow: 0x9a63dd },
  { skin: 0xd79b72, hair: 0xb389f0, shine: 0xd6bcfa, dress: 0xf57fb5, trim: 0xc4f2ee, sock: 0x9a63dd, bow: 0x3ccbc4 },
];

export function drawDoll(scheme: number) {
  const { skin, hair, shine, dress, trim, sock, bow } = pick(DOLLS, scheme);
  const middle = 28;
  const getSide = (x: number) => Math.abs(x - middle);
  const paintHair: Paint = (x, y) => ((getSide(x) * 2 + y) % 7 < 2 ? shine : hair);
  return drawShapes(57, 76, [
    [(x, y) => isOval(getSide(x), y, 20.5, 31, 6, 11), paintHair],
    [(x, y) => isOval(getSide(x), y, 0, 20, 18, 17), paintHair],
    [(x, y) => Math.abs(getSide(x) - 5) < 3.2 && y > 54 && y < 73, (_, y) => (y > 68 ? bow : y % 4 < 2 ? sock : WHITE)],
    [(x, y) => isOval(getSide(x) - (y - 46) * 0.7, y, 12, 46, 3.8, 7.5), (_, y) => (y < 43 ? dress : skin)],
    [
      (x, y) => y > 37 && y < 61 + Math.sin(x * 1.1) && getSide(x) < 6 + (y - 38) * 0.6,
      (x, y) => {
        if (y < 41 && getSide(x) < 6) return WHITE;
        if (y > 57) return WHITE;
        if (y > 54) return trim;
        if (isHeart(x, y, middle, 48, 4)) return bow;
        return dress;
      },
    ],
    [
      (x, y) => isOval(getSide(x), y, 0, 24, 15, 14),
      (x, y) => {
        const side = getSide(x);
        const eye = getEye(x, y, middle, 7, 25);
        if (eye !== null) return eye;
        if (isOval(side, y, 11, 30, 2.4, 1.8)) return PINK;
        if (isSmile(side, y, 32) || (side === 3 && y === 31)) return 0xc24b55;
        if (side < 1 && y === 29) return PINK;
        return skin;
      },
    ],
    [
      (x, y) => y < 21 && isOval(getSide(x), y, 0, 22, 16, 16) && y < 13 + getSide(x) * 0.5 + (Math.abs(x - middle) % 4 === 0 ? 1 : 0),
      paintHair,
    ],
    [(x, y) => isBow(getSide(x), y, 19, 19, 5.5), (x) => (Math.abs(getSide(x) - 19) < 1.5 ? trim : bow)],
  ]);
}
