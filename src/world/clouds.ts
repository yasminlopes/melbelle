import { Group, MeshLambertMaterial, type Vector3 } from 'three';
import { createRandom, mix } from '../core/color.ts';
import { cloneMesh, fillBox } from '../core/voxels.ts';

export function createClouds() {
  const random = createRandom(8);
  const puffs = [
    [0, 0, 11],
    [-12, -2, 8],
    [12, -2, 9],
    [21, -4, 5],
  ];
  const cloud = fillBox([30, 12, 8], (x, y, z) => {
    const isInside = y > -7 && puffs.some(([cx, cy, radius]) => Math.hypot(x - cx, y - cy, z * 1.5) < radius);
    return isInside ? mix(0xffffff, 0xe6f4fb, random() * 0.8) : null;
  }).toSolid();
  cloud.material = new MeshLambertMaterial({ vertexColors: true, emissive: 0x8a9aa0, fog: false });
  const clouds = new Group();
  for (let index = 0; index < 5; index++) {
    const copy = cloneMesh(cloud);
    copy.position.set(index * 190 - 380, 118 + (index % 3) * 34, -480 - (index % 2) * 40);
    copy.scale.setScalar(1.9 + (index % 3) * 0.5);
    clouds.add(copy);
  }
  return {
    clouds,
    drift(elapsed: number, { x, z }: Vector3) {
      clouds.position.set(x * 0.9, 0, z);
      for (const copy of clouds.children) copy.position.x = copy.position.x > 475 ? -475 : copy.position.x + elapsed * 7;
    },
  };
}
