import { SKATES } from '../characters/skates.ts';
import { drawShapes, isHeart, isOval, pick, WHITE } from './shapes.ts';

export function drawSkates(scheme: number) {
  const { boot, shade, sole, wheel, hub, heart, cuff } = pick(SKATES, scheme);
  const isWheel = (x: number, y: number, size: number) => [17, 46].some((cx) => isOval(x, y, cx, 54, size, size));
  return drawShapes(66, 64, [
    [(x, y) => y > 44 && y < 52 && (Math.abs(x - 17) < 4 || Math.abs(x - 46) < 4 || (y < 49 && x > 14 && x < 49)), () => 0xc3bccb],
    [(x, y) => isOval(x, y, 59, 48, 4.5, 4.5), () => shade],
    [(x, y) => isWheel(x, y, 8), (x, y) => (isWheel(x, y, 2.4) ? WHITE : isWheel(x, y, 4.4) ? hub : wheel)],
    [
      (x, y) => (x > 9 && x < 33 - Math.max(12 - y, 0) * 0.1 && y > 6 && y < 41) || (isOval(x, y, 33, 39, 25, 15) && y < 41 && x > 12),
      (x, y) => {
        if (isHeart(x, y, 19, 24, 5)) return heart;
        if (x > 48) return shade;
        if (x < 14 && y > 26) return shade;
        const lace = x - 27 - Math.max(y - 22, 0) * 0.9;
        if (y > 12 && y < 34 && lace > 0 && lace < 7) return y % 4 < 2 ? WHITE : shade;
        return boot;
      },
    ],
    [(x, y) => x > 7 && x < 35 && y > 2 && y < 10, (x) => (x % 4 < 2 ? WHITE : cuff)],
    [(x, y) => x > 8 && x < 60 && y > 40 && y < 45, () => sole],
  ]);
}
