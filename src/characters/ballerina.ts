import { mix } from '../core/color.ts';
import { createDoll } from './doll.ts';
import { drawFace, getHeadReach, HAIR, HAIR_SHINE, isEar, SKIN } from './face.ts';
import { fillBox } from '../core/voxels.ts';

const GOLD = 0xe9b83f;
const GEM = 0xf06ba8;
const BODICE = 0xee9f9c;
const VEIL = 0xf6a9d6;
const SATIN = 0xffe3f1;
const LACE = 0xfffffe;
const LACE_SHADE = 0xe9dff0;
const VEIL_SHINE = 0xffd3ec;
const TIGHTS = 0xfbd0dd;
const SHOES = 0xf49fbd;

function buildHead() {
  const head = fillBox([16, 20, 14], (x, y, z) => {
    if (Math.hypot(x, (y - 15) * 1.15, z + 1) < 5.8) return (x + y * 2 + z) % 7 === 0 ? HAIR_SHINE : HAIR;
    if (isEar(x, y, z)) return SKIN;
    const reach = getHeadReach(x, y, z);
    const isHair = y > 7.5 - x ** 2 * 0.022 || (z < 1 && y > 0) || (z < -2 && y > -5 - z * 0.2);
    if (reach > (isHair ? 1.14 : 1)) return null;
    if (!isHair) return SKIN;
    return Math.round(Math.atan2(x, z + 2) * 9) % 4 === 0 ? mix(HAIR, HAIR_SHINE, 0.6) : HAIR;
  });

  for (let x = -10; x <= 10; x++) {
    const z = Math.round(Math.sqrt(Math.max(112 - x ** 2, 0)));
    const height = Math.abs(x) < 2 ? 4 : Math.abs(x) % 4 === 0 ? 2 : 1;
    for (let y = 0; y <= height; y++) {
      const isGem = y === height && x % 4 === 0;
      head.set(x, 9 + y, z, isGem ? GEM : GOLD);
      head.set(x, 9 + y, z - 1, GOLD);
    }
  }

  drawFace(head, true);
  return head.toMesh();
}

function buildTorso() {
  return fillBox([8, 15, 7], (x, y, z) => {
    if (y < 0) return null;
    if (y > 11) return Math.hypot(x, z) < 2.8 ? SKIN : null;
    const reach = Math.hypot(x / (5.4 + y * 0.14), z / 4.6);
    if (reach > 1) return null;
    const neckline = y - (7 + Math.abs(x) * 0.45);
    if (neckline > 0.6) return SKIN;
    if (z > 0 && neckline > -1.2) return (x + y) % 3 === 0 ? GEM : GOLD;
    if (z > 0 && (x === 0 || (Math.abs(x) < 2 && Math.abs(y - 4) < 2))) return x === 0 && y === 4 ? GEM : GOLD;
    return BODICE;
  }).toMesh();
}

function buildSkirt() {
  return fillBox([22, 21, 22], (x, y, z) => {
    if (y > 1 || y < -19) return null;
    const drop = Math.max(-y / 19, 0);
    const angle = Math.atan2(x, z);
    const radius = 6.2 + 12.5 * drop ** 0.7 + Math.sin(angle * 11) * drop * 0.9;
    const distance = Math.hypot(x, z);
    if (y >= 0) return distance < 7.4 + (Math.round(angle * 8) % 2) * 0.7 ? LACE : null;
    const veil = -1 - 12.5 * Math.sqrt(Math.abs(Math.sin(angle * 2)));
    const isVeil = y > veil;
    if (distance > radius + (isVeil ? 1 : 0) || distance < radius - 2) return null;
    if (isVeil) return y < veil + 1.4 ? GOLD : (x * 3 + y * 5 + z * 7) % 9 === 0 ? VEIL_SHINE : VEIL;
    if (y === -15) return GOLD;
    if (y < -15) return (Math.round(angle * 14) + y) % 3 === 0 ? LACE_SHADE : LACE;
    return SATIN;
  }).toMesh();
}

const buildArm = () =>
  fillBox([4, 16, 4], (x, y, z) => {
    if (y > 2) return null;
    const distance = Math.hypot(x, z);
    if (Math.hypot(x, y + 2, z) < 4) return (x + y + z) % 5 === 0 ? VEIL_SHINE : VEIL;
    if (Math.hypot(x, y + 13, z) < 2.4) return SKIN;
    return y < 0 && y > -13 && distance < 2 ? SKIN : null;
  }).toMesh();

const buildLeg = () =>
  fillBox([4, 21, 6], (x, y, z) => {
    if (y > 0 || y < -20) return null;
    if (y < -16 && Math.hypot(x / 2.8, (y + 19) / 2.6, (z - 1.2) / 4.6) < 1) return y > -18 && z > 0 && z < 3 ? TIGHTS : SHOES;
    return y > -19 && Math.hypot(x, z) < 2.4 ? TIGHTS : null;
  }).toMesh();

export const createBallerina = () =>
  createDoll({
    head: buildHead(),
    torso: buildTorso(),
    skirt: buildSkirt(),
    arms: [buildArm(), buildArm()],
    legs: [buildLeg(), buildLeg()],
    waist: 32,
    hip: 21,
    neck: 24,
    shoulder: [7, 9],
    stance: 3.4,
    fabrics: {
      veil: { [VEIL]: 0, [VEIL_SHINE]: 0.5 },
      satin: { [SATIN]: 0 },
      lace: { [LACE]: 0, [LACE_SHADE]: -0.1 },
      trim: { [GOLD]: 0 },
      gems: { [GEM]: 0 },
      bodice: { [BODICE]: 0 },
      tights: { [TIGHTS]: 0 },
      shoes: { [SHOES]: 0 },
    },
  });
