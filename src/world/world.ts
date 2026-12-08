import { Group, type Mesh, type MeshLambertMaterial, type Vector3 } from 'three';
import { createRandom } from '../core/color.ts';
import { cloneMesh } from '../core/voxels.ts';
import { createGround } from './ground.ts';
import { addObstacle, getPathDistance, GROVE, HOUSE, PLACES, POND, RAINBOW, WORLD_RADIUS, type Spot } from './map.ts';
import { buildDuck, buildHouse, buildLily, buildMushroom, buildRainbow, buildTree } from './scenery.ts';
import { createShadow } from './shadow.ts';

const TREES = 64;
const TREE_COLORS: [dark: number, light: number][] = [
  [0xdb5f9d, 0xffb3d9],
  [0xf0ad12, 0xffe066],
  [0x3f9447, 0x8fd06a],
];

interface Prop {
  mesh: Mesh;
  material: MeshLambertMaterial;
  width: number;
}

function pickTreeSpots() {
  const random = createRandom(21);
  const spots: Spot[] = [];
  for (let attempt = 0; attempt < 4000 && spots.length < TREES; attempt++) {
    const angle = random() * Math.PI * 2;
    const distance = spots.length < 34 ? WORLD_RADIUS + 12 : 100 + random() * (WORLD_RADIUS - 125);
    const spot = { x: Math.cos(angle) * distance, z: Math.sin(angle) * distance };
    const isOpen =
      distance > WORLD_RADIUS ||
      (getPathDistance(spot.x, spot.z) > 30 && PLACES.every(({ x, z }) => Math.hypot(spot.x - x, spot.z - z) > 82));
    if (isOpen && spots.every(({ x, z }) => Math.hypot(spot.x - x, spot.z - z) > 48)) spots.push(spot);
  }
  return spots;
}

export function createWorld() {
  const world = new Group();
  const props: Prop[] = [];
  const random = createRandom(9);

  function place(model: Mesh, { x, z }: Spot, scale: number, width: number, turn = 0) {
    const mesh = cloneMesh(model);
    const material = (model.material as MeshLambertMaterial).clone();
    mesh.material = material;
    mesh.position.set(x, 0, z);
    mesh.scale.setScalar(scale);
    mesh.rotation.y = turn;
    world.add(mesh);
    props.push({ mesh, material, width });
  }

  function shade({ x, z }: Spot, radius: number) {
    const shadow = createShadow(radius);
    shadow.position.set(x, 0.15, z);
    world.add(shadow);
  }

  world.add(createGround());

  const trees = TREE_COLORS.map((colors, index) => buildTree(colors, index + 1));
  pickTreeSpots().forEach((spot, index) => {
    place(trees[index % trees.length], spot, 2 + random() * 0.6, 34, random() * 6);
    shade(spot, 20);
    addObstacle({ ...spot, radius: 6 });
  });

  place(buildHouse(), HOUSE, 2.7, 48);
  shade(HOUSE, 50);
  place(buildRainbow(), RAINBOW, 4, 0);
  [
    [0, 0, 2.6, 0xee5a52],
    [34, 16, 1.7, 0xb389f0],
    [-30, 20, 1.9, 0xff9f45],
    [14, -34, 1.6, 0xf57fb5],
  ].forEach(([x, z, scale, cap]) => {
    const spot = { x: GROVE.x + x, z: GROVE.z + z };
    place(buildMushroom(cap), spot, scale, scale * 10, x);
    shade(spot, scale * 7);
    addObstacle({ ...spot, radius: scale * 5 });
  });

  const lily = buildLily();
  for (const [x, z, turn] of [
    [-30, 12, 0],
    [24, -24, 2],
    [8, 32, 4],
    [-14, -32, 1],
  ]) {
    const leaf = cloneMesh(lily);
    leaf.position.set(POND.x + x, -2.6, POND.z + z);
    leaf.rotation.y = turn;
    world.add(leaf);
  }

  const duck = buildDuck();
  const ducks = [1.5, 1.05, 1.05, 1.05].map((scale) => {
    const mesh = cloneMesh(duck);
    mesh.scale.setScalar(scale);
    world.add(mesh);
    return mesh;
  });

  return {
    world,
    update(elapsed: number, time: number, focus: Vector3, camera: Vector3) {
      ducks.forEach((mesh, index) => {
        const turn = time * 0.3 - index * 0.55 - (index ? 0.15 : 0);
        mesh.position.set(POND.x + Math.cos(turn) * 21, -3.6 + Math.sin(time * 2.4 + index) * 0.4, POND.z + Math.sin(turn) * 21);
        mesh.rotation.y = -turn;
      });
      const reach = camera.z - focus.z;
      for (const { mesh, material, width } of props) {
        const ahead = (mesh.position.z - focus.z) / reach;
        const isHiding =
          width > 0 && ahead > -0.06 && ahead < 1.15 && Math.abs(mesh.position.x - focus.x) < width + 22 + Math.max(ahead - 0.3, 0) * 90;
        const opacity = material.opacity + ((isHiding ? 0 : 1) - material.opacity) * Math.min(elapsed * 9, 1);
        material.opacity = opacity > 0.99 ? 1 : opacity;
        mesh.visible = opacity > 0.02;
        const isFaded = material.opacity < 1;
        if (material.transparent !== isFaded) material.needsUpdate = true;
        material.transparent = isFaded;
      }
    },
  };
}
