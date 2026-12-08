import { fillBox } from '../core/voxels.ts';

export const SKATES = [
  { boot: 0xf9a3cb, shade: 0xf57fb5, sole: 0x9a63dd, wheel: 0x3ccbc4, hub: 0xffd230, heart: 0xffffff, cuff: 0xffe3f1 },
  { boot: 0x86d4f7, shade: 0x4d94f0, sole: 0xffd230, wheel: 0xf57fb5, hub: 0xffffff, heart: 0xffd94a, cuff: 0xe6f6ff },
  { boot: 0xc9a6f5, shade: 0x9a63dd, sole: 0xf57fb5, wheel: 0xff9233, hub: 0xffe58a, heart: 0xf9d5e7, cuff: 0xf4ecff },
];

export const SKATE_HEIGHT = 4;

const AXLES = [-3, 4];

export function buildSkate(scheme: number) {
  const { boot, shade, sole, wheel, hub, cuff } = SKATES[scheme % SKATES.length];
  const getWheel = (side: number, y: number, z: number) => {
    const reach = y === 1 ? 2 : 1.5;
    if (side < 2 || side > 3 || !AXLES.some((axle) => Math.abs(z - axle) < reach)) return null;
    return y === 1 && AXLES.includes(z) ? hub : wheel;
  };
  const getBoot = (y: number, z: number) => {
    if (y === 3) return sole;
    if (z > 4) return y < 7 ? shade : null;
    if (y < 8) return boot;
    if (z > 3 || y > 12) return null;
    if (y === 12) return cuff;
    return z === 3 && y % 2 ? 0xffffff : boot;
  };
  return fillBox([4, 13, 8], (x, y, z) => {
    const side = Math.abs(x);
    if (y < 0) return null;
    if (y < 3) return getWheel(side, y, z);
    return side > 3 || z < -5 || z > (side === 3 ? 6 : 7) ? null : getBoot(y, z);
  }).toSolid();
}
