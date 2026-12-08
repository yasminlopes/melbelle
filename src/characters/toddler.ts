import { createRandom, mix } from '../core/color.ts';
import { createDoll } from './doll.ts';
import { drawFace, getHeadReach, HAIR, HAIR_SHINE, isEar, SKIN } from './face.ts';
import { fillBox } from '../core/voxels.ts';

const DRESS = 0xf9b4b4;
const DRESS_FOLD = 0xf6a6a8;
const TULLE = 0xfcc0bd;
const TULLE_SHINE = 0xffd3cf;
const TULLE_SHADE = 0xf5aaac;
const SANDAL = 0xf3b5ae;
const STRAP = 0xfff6f0;
const SOLE = 0x2c3140;

function createCurls() {
  const random = createRandom(11);
  const curls: [x: number, y: number, z: number, radius: number][] = [];
  for (const side of [-1, 1]) {
    for (let curl = 0; curl < 15; curl++) {
      const drop = curl / 15;
      curls.push([side * (11 + random() * 5.5), 8 - drop * 17, -3 + random() * 6 - drop * 2, 2.4 + random() * 1.5]);
    }
  }
  for (let curl = 0; curl < 22; curl++) {
    const angle = random() * Math.PI * 2;
    curls.push([Math.cos(angle) * 8 * random(), 9.5 + random() * 2, -2 + Math.sin(angle) * 7 * random(), 2.2 + random()]);
  }
  for (const x of [-6, -3, 1, 5]) curls.push([x, 9 - Math.abs(x) * 0.2, 8.4, 1.9]);
  return curls;
}

function buildHead() {
  const curls = createCurls();
  const head = fillBox([20, 15, 14], (x, y, z) => {
    const reach = getHeadReach(x, y, z);
    const isFace = z > 3 && y < 7 && reach <= 1;
    if (!isFace) {
      for (const [cx, cy, cz, radius] of curls) {
        const distance = Math.hypot(x - cx, y - cy, z - cz);
        if (distance < radius) return (Math.round(distance * 2 + x + y) & 3) === 0 ? HAIR_SHINE : mix(HAIR, HAIR_SHINE, 0.15);
      }
    }
    if (isEar(x, y, z) && z > 0) return SKIN;
    const isHair = y > 8 - x ** 2 * 0.02 || (z < 1 && y > 0) || (z < -2 && y > -9);
    if (reach > (isHair ? 1.12 : 1)) return null;
    return isHair ? HAIR : SKIN;
  });
  drawFace(head, false);
  return head.toMesh();
}

const buildTorso = () =>
  fillBox([7, 10, 6], (x, y, z) => {
    if (y < 0) return null;
    if (y > 8) return Math.hypot(x, z) < 2.6 ? SKIN : null;
    if (Math.hypot(x / 5.6, z / 4.6) > 1) return null;
    if (y > 5) return Math.abs(x) === 4 ? DRESS : SKIN;
    return (y + (x >> 2)) % 2 ? DRESS : DRESS_FOLD;
  }).toMesh();

const buildSkirt = () =>
  fillBox([17, 14, 17], (x, y, z) => {
    if (y > 0 || y < -12) return null;
    const drop = -y / 12;
    const angle = Math.atan2(x, z);
    const fold = Math.sin(angle * 13);
    const tuck = y < -10 ? (-10 - y) * 1.3 : 0;
    const radius = 5.8 + 8 * drop ** 0.55 + fold * drop * 0.8 - tuck;
    const distance = Math.hypot(x, z);
    if (distance > radius || distance < radius - (tuck ? 3.5 : 2)) return null;
    if (fold > 0.4) return TULLE_SHINE;
    return fold < -0.5 ? TULLE_SHADE : TULLE;
  }).toMesh();

const buildArm = () =>
  fillBox([3, 12, 3], (x, y, z) => {
    if (y > 1) return null;
    if (Math.hypot(x, y + 9.5, z) < 2.5) return SKIN;
    return y > -10 && Math.hypot(x, z) < 2.3 ? SKIN : null;
  }).toMesh();

const buildLeg = () =>
  fillBox([4, 13, 6], (x, y, z) => {
    if (y > 0 || y < -12) return null;
    const foot = Math.hypot(x / 2.9, (z - 1.3) / 4.4);
    if (y === -12) return foot < 1.08 ? SOLE : null;
    if (y < -9 && foot < 1) {
      if (z > 2 && z < 5) return STRAP;
      return z < 0 ? SANDAL : SKIN;
    }
    if (y === -9 && z > 0 && z < 4 && Math.abs(x) < 3) return SANDAL;
    return Math.hypot(x, z) < 2.7 ? SKIN : null;
  }).toMesh();

export function createToddler() {
  const toddler = createDoll({
    head: buildHead(),
    torso: buildTorso(),
    skirt: buildSkirt(),
    arms: [buildArm(), buildArm()],
    legs: [buildLeg(), buildLeg()],
    waist: 20,
    hip: 12.5,
    neck: 19,
    shoulder: [6.4, 6],
    stance: 3.3,
    fabrics: {
      dress: { [DRESS]: 0, [DRESS_FOLD]: -0.1 },
      tulle: { [TULLE]: 0, [TULLE_SHINE]: 0.25, [TULLE_SHADE]: -0.1 },
      sandals: { [SANDAL]: 0 },
      straps: { [STRAP]: 0 },
    },
  });
  toddler.root.scale.setScalar(0.86);
  return toddler;
}
