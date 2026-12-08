import { Group } from 'three';
import { getWingColor, WINGS } from '../artworks/butterfly.ts';
import { INK } from '../artworks/shapes.ts';
import { WING } from '../artworks/wing.ts';
import { load, save } from '../core/storage.ts';
import { cloneMesh, createVoxels } from '../core/voxels.ts';

const LIMIT = 8;
const SIZE = 0.56;
const MIDDLE = 18;

function buildWing(scheme: number) {
  const wing = createVoxels();
  for (const pixel of WING) wing.set(pixel.x, MIDDLE - pixel.y, 0, getWingColor(pixel, WINGS[scheme % WINGS.length]));
  return wing.toSolid();
}

function buildBody() {
  const body = createVoxels();
  for (let y = -10; y <= 6; y++) for (const x of [-1, 0]) for (const z of [0, 1]) body.set(x, y, z, INK);
  for (let x = -3; x <= 2; x++)
    for (let y = 6; y <= 11; y++) for (let z = -1; z <= 2; z++) body.set(x, y, z, y > 9 || z < 1 ? INK : 0xe3ab84);
  for (const x of [-2, 1]) body.set(x, 8, 2, INK);
  for (const x of [-1, 0]) body.set(x, 7, 2, 0xe0697a);
  for (const side of [-1, 1]) for (let step = 0; step < 4; step++) body.set(side * (1 + step) - (side < 0 ? 0 : 1), 12 + step, 0, INK);
  return body.toSolid();
}

export function createButterflies() {
  const group = new Group();
  const body = buildBody();
  let schemes = load<number[]>('butterflies-painted', []);
  let flying: { root: Group; wings: Group[]; phase: number; age: number }[] = [];
  let released = 0;

  function release(scheme: number, isNew: boolean) {
    const root = new Group();
    const wing = buildWing(scheme);
    const wings = [1, -1].map((side) => {
      const hinge = new Group();
      const half = cloneMesh(wing);
      half.scale.x = side;
      hinge.add(half);
      root.add(hinge);
      return hinge;
    });
    root.add(cloneMesh(body));
    group.add(root);
    flying.push({ root, wings, phase: released * 2.4, age: isNew ? 0 : 10 });
    released++;
    if (flying.length > LIMIT) {
      group.remove(flying[0].root);
      flying = flying.slice(1);
    }
  }

  for (const scheme of schemes) release(scheme, false);

  return {
    group,
    add(scheme: number) {
      schemes = [...schemes, scheme].slice(-LIMIT);
      save('butterflies-painted', schemes);
      release(scheme, true);
    },
    update(elapsed: number, time: number, leader: { x: number; z: number }) {
      for (const butterfly of flying) {
        const { root, wings, phase } = butterfly;
        butterfly.age += elapsed;
        const arrival = Math.min(butterfly.age / 3, 1);
        const turn = time * 0.35 + phase;
        const reach = 30 + (phase % 3) * 16;
        root.position.set(
          leader.x + Math.cos(turn) * reach * arrival,
          58 + arrival * 24 + Math.sin(time * 1.3 + phase) * 6 + (phase % 2) * 8,
          leader.z + 30 * (1 - arrival) + Math.sin(turn * 1.3) * reach * 0.7 * arrival,
        );
        root.rotation.set(-0.35, Math.sin(turn) * 0.4, Math.sin(time + phase) * 0.2);
        root.scale.setScalar(SIZE * (0.7 + (1 - arrival) * 1.1));
        wings.forEach((hinge, index) => (hinge.rotation.y = (index ? 1 : -1) * (0.5 + Math.sin(time * 9 + phase) * 0.45)));
      }
    },
  };
}
