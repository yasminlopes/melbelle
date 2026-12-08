import { BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial } from 'three';

const OFFSET = 128;
const REACH = 2;
const SIDES = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];

const cube = new BoxGeometry(1, 1, 1);
const material = new MeshLambertMaterial();
const solidMaterial = new MeshLambertMaterial({ vertexColors: true });

const FACES = SIDES.map((normal) => {
  const axis = normal.findIndex(Boolean);
  const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b]) => {
    const corner = normal.map((value) => value / 2);
    corner[u] = a / 2;
    corner[v] = b / 2;
    return corner;
  });
  return { normal, corners: normal[axis] > 0 ? corners : corners.reverse() };
});

export function createVoxels() {
  const cells = new Map<number, number>();
  const toKey = (x: number, y: number, z: number) => (x + OFFSET) | ((y + OFFSET) << 8) | ((z + OFFSET) << 16);
  const fromKey = (key: number) => [(key & 255) - OFFSET, ((key >> 8) & 255) - OFFSET, ((key >> 16) & 255) - OFFSET];
  const isFilled = (x: number, y: number, z: number) => cells.has(toKey(x, y, z));

  function getLight(x: number, y: number, z: number) {
    let filled = 0;
    let total = 0;
    for (let dx = -REACH; dx <= REACH; dx++) {
      for (let dy = -REACH; dy <= REACH; dy++) {
        for (let dz = -REACH; dz <= REACH; dz++) {
          total++;
          if (isFilled(x + dx, y + dy, z + dz)) filled++;
        }
      }
    }
    return 1 - Math.max(filled / total - 0.45, 0) * 1.1;
  }

  return {
    isFilled,
    set(x: number, y: number, z: number, color: number) {
      cells.set(toKey(x, y, z), color);
    },
    paintFront(x: number, y: number, color: number) {
      for (let z = 30; z > 0; z--) {
        if (!isFilled(x, y, z)) continue;
        cells.set(toKey(x, y, z), color);
        return;
      }
    },
    toSolid() {
      const positions: number[] = [];
      const normals: number[] = [];
      const colors: number[] = [];
      const indices: number[] = [];
      const paint = new Color();
      for (const [key, color] of cells) {
        const [x, y, z] = fromKey(key);
        const exposed = FACES.filter(({ normal: [dx, dy, dz] }) => !isFilled(x + dx, y + dy, z + dz));
        if (!exposed.length) continue;
        paint.set(color).multiplyScalar(getLight(x, y, z));
        for (const { normal, corners } of exposed) {
          const first = positions.length / 3;
          for (const [dx, dy, dz] of corners) {
            positions.push(x + dx, y + dy, z + dz);
            normals.push(...normal);
            colors.push(paint.r, paint.g, paint.b);
          }
          indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
        }
      }
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
      geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
      geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
      geometry.setIndex(indices);
      return new Mesh(geometry, solidMaterial);
    },
    toMesh() {
      const visible = [...cells].flatMap(([key, color]) => {
        const [x, y, z] = fromKey(key);
        return SIDES.every(([dx, dy, dz]) => isFilled(x + dx, y + dy, z + dz)) ? [] : [{ x, y, z, color }];
      });
      const mesh = new InstancedMesh(cube, material, visible.length);
      const matrix = new Matrix4();
      const paint = new Color();
      const lights = visible.map(({ x, y, z }) => getLight(x, y, z));
      mesh.userData = { colors: visible.map(({ color }) => color), lights } satisfies Paintable;
      visible.forEach(({ x, y, z, color }, index) => {
        mesh.setMatrixAt(index, matrix.makeTranslation(x, y, z));
        mesh.setColorAt(index, paint.set(color).multiplyScalar(lights[index]));
      });
      mesh.frustumCulled = false;
      return mesh;
    },
  };
}

export interface Paintable {
  colors: number[];
  lights: number[];
}

export type Voxels = ReturnType<typeof createVoxels>;

export function fillBox(
  size: [x: number, y: number, z: number],
  getColor: (x: number, y: number, z: number) => number | null,
  voxels = createVoxels(),
) {
  const [width, height, depth] = size;
  for (let x = -width; x <= width; x++) {
    for (let y = -height; y <= height; y++) {
      for (let z = -depth; z <= depth; z++) {
        const color = getColor(x, y, z);
        if (color !== null) voxels.set(x, y, z, color);
      }
    }
  }
  return voxels;
}

export const cloneMesh = ({ geometry, material: look }: Mesh) => new Mesh(geometry, look);
