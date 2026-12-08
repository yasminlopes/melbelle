import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshLambertMaterial } from 'three';
import { createRandom, mix } from '../core/color.ts';
import { getPathDistance, POND, WORLD_RADIUS } from './map.ts';

const TILE = 8;

function getTile(x: number, z: number, random: () => number): [height: number, color: number] {
  const shore = Math.hypot(x - POND.x, z - POND.z) - POND.radius;
  if (shore < -6) return [-0.4, mix(0x58b9ea, 0x86d4f7, random())];
  if (shore < 4 || getPathDistance(x, z) < 9) return [0, mix(0xf0d59c, 0xf9e6b8, random())];
  const isLight = (Math.round(x / TILE) + Math.round(z / TILE)) % 2;
  return [0, mix(0x7cc95a, 0x97db6d, isLight ? 0.75 + random() * 0.25 : random() * 0.3)];
}

export function createGround() {
  const reach = Math.ceil((WORLD_RADIUS + 36) / TILE);
  const random = createRandom(4);
  const tiles: [x: number, y: number, z: number, color: number][] = [];
  for (let x = -reach; x <= reach; x++) {
    for (let z = -reach; z <= reach; z++) {
      const distance = Math.hypot(x, z) / reach;
      if (distance > 0.98 + random() * 0.02) continue;
      const [height, color] = getTile(x * TILE, z * TILE, random);
      tiles.push([x, height, z, color]);
      if (distance > 0.94) tiles.push([x, -1, z, 0xb07a4f], [x, -2, z, 0x93623d]);
    }
  }
  const ground = new InstancedMesh(new BoxGeometry(TILE, TILE, TILE), new MeshLambertMaterial(), tiles.length);
  const matrix = new Matrix4();
  const paint = new Color();
  tiles.forEach(([x, y, z, color], index) => {
    ground.setMatrixAt(index, matrix.makeTranslation(x * TILE, (y - 0.5) * TILE, z * TILE));
    ground.setColorAt(index, paint.set(color));
  });
  return ground;
}
