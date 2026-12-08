import type { Mesh } from 'three';
import { createVoxels, type Voxels } from '../core/voxels.ts';
import { LEAF, LEAF_LIGHT, plantDaisy, plantLeaf, plantRose, plantSunflower, plantTulip, plantWhiteRose, toSpot } from './flowers.ts';

export interface FlowerKind {
  name: string;
  mesh: Mesh;
}

export const RED_ROSE = 5;

const STEM = 15;

function growFlower(plant: (voxels: Voxels) => void, hasStem = true) {
  const voxels = createVoxels();
  if (hasStem) {
    for (let y = 0; y < STEM; y++)
      for (const [x, z] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ])
        voxels.set(x, y, z, y % 4 ? LEAF : LEAF_LIGHT);
  }
  for (const twist of [0.4, 3.4]) plantLeaf(voxels, toSpot([0, 1, 0], [0, 1, 0.01], twist), 9);
  plant(voxels);
  return voxels.toSolid();
}

export function createFlowerKinds(): FlowerKind[] {
  const spot = toSpot([0, STEM, 0], [0, 0.6, 0.8], 0.4);
  const bud = toSpot([0, 1, 0], [0, 1, 0.01], 0);
  return [
    { name: 'rosas cor-de-rosa', mesh: growFlower((voxels) => plantRose(voxels, spot, 7.5, [0xb3123f, 0xf07da2])) },
    { name: 'girassóis', mesh: growFlower((voxels) => plantSunflower(voxels, spot, 9.5)) },
    { name: 'margaridas brancas', mesh: growFlower((voxels) => plantDaisy(voxels, spot, 8, [0xffffff, 0xf2cf3a], 8)) },
    { name: 'tulipas roxas', mesh: growFlower((voxels) => plantTulip(voxels, bud, 0x9a6bdc), false) },
    { name: 'rosas brancas', mesh: growFlower((voxels) => plantWhiteRose(voxels, spot, 7.5)) },
    { name: 'rosas vermelhas', mesh: growFlower((voxels) => plantRose(voxels, spot, 7.5, [0x7a0718, 0xe3182f])) },
    { name: 'rosas amarelas', mesh: growFlower((voxels) => plantRose(voxels, spot, 7.5, [0xe08a00, 0xffe34d])) },
    { name: 'tulipas vermelhas', mesh: growFlower((voxels) => plantTulip(voxels, bud, 0xe5383b), false) },
    { name: 'tulipas amarelas', mesh: growFlower((voxels) => plantTulip(voxels, bud, 0xffd230), false) },
    { name: 'margaridas azuis', mesh: growFlower((voxels) => plantDaisy(voxels, spot, 8, [0x4d94f0, 0xffe066], 8)) },
    { name: 'gérberas laranja', mesh: growFlower((voxels) => plantDaisy(voxels, spot, 8.5, [0xff7426, 0x6b3320], 11)) },
  ];
}
