import { Group, InstancedMesh, Object3D, Quaternion, Vector3, type Mesh } from 'three';

interface Held {
  kind: number;
  position: Vector3;
  turn: Quaternion;
  size: number;
}

const LIMIT = 100;
const SIZE = 0.6;
const STEM = 10;
const ROOM = 62;
const MAX_RADIUS = 27;
const CHIN = 17;
const GOLDEN_ANGLE = 2.39996;
const SETTLE_SECONDS = 1.5;
const UP = new Vector3(0, 1, 0);
const LEAN = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.85);

const toHeld = (kind: number): Held => ({ kind, position: new Vector3(), turn: new Quaternion(), size: 0 });

export function createBouquet(models: Mesh[]) {
  const group = new Group();
  const meshes = models.map(({ geometry, material }) => {
    const mesh = new InstancedMesh(geometry, material, LIMIT);
    mesh.count = 0;
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  });
  const dummy = new Object3D();
  const direction = new Vector3();
  const goal = new Vector3();
  const turn = new Quaternion();
  let flowers: Held[] = [];
  let settling = 0;

  return {
    group,
    add(kind: number) {
      flowers = [...flowers, toHeld(kind)].slice(-LIMIT);
      settling = SETTLE_SECONDS;
    },
    replace(kinds: number[]) {
      flowers = kinds.map(toHeld);
      settling = SETTLE_SECONDS;
    },
    getKinds: () => flowers.map(({ kind }) => kind),
    update(elapsed: number) {
      if (!settling) return;
      settling = Math.max(settling - elapsed, 0);
      const follow = 1 - Math.exp(-elapsed * 7);
      const radius = Math.min(Math.sqrt((flowers.length * ROOM) / (Math.PI * 2)), MAX_RADIUS);
      const spread = Math.min(0.5 + flowers.length * 0.05, 1.45);
      for (const mesh of meshes) mesh.count = 0;
      flowers.forEach((flower, index) => {
        const tilt = spread * Math.sqrt(index / Math.max(flowers.length, 4));
        const angle = index * GOLDEN_ANGLE;
        direction.set(Math.sin(tilt) * Math.cos(angle), Math.cos(tilt), Math.sin(tilt) * Math.sin(angle)).applyQuaternion(LEAN);
        goal.copy(direction).multiplyScalar(radius - STEM);
        goal.y += Math.min(CHIN - radius - 8, 2);
        goal.z += radius * 0.35;
        flower.position.lerp(goal, follow);
        flower.turn.slerp(turn.setFromUnitVectors(UP, direction), follow);
        flower.size += (SIZE - flower.size) * follow;
        dummy.position.copy(flower.position);
        dummy.quaternion.copy(flower.turn);
        dummy.scale.setScalar(flower.size);
        dummy.updateMatrix();
        const mesh = meshes[flower.kind];
        mesh.setMatrixAt(mesh.count++, dummy.matrix);
      });
      for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
