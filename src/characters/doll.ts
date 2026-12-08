import { Color, Group, InstancedMesh, Matrix4, Vector3, type Object3D } from 'three';
import { mix } from '../core/color.ts';
import { attach } from '../core/motion.ts';
import { cloneMesh, type Paintable } from '../core/voxels.ts';
import { buildSkate, SKATE_HEIGHT } from './skates.ts';

type Fabrics = Record<string, Record<number, number>>;
export type Clothes = Record<string, number>;

const getShade = (color: number, shift: number) => mix(color, shift > 0 ? 0xffffff : 0x000000, Math.abs(shift));

export interface DollParts {
  head: Object3D;
  torso: Object3D;
  skirt: Object3D;
  arms: Object3D[];
  legs: Object3D[];
  waist: number;
  hip: number;
  neck: number;
  shoulder: [x: number, y: number];
  stance: number;
  fabrics: Fabrics;
}

export function createDoll(parts: DollParts) {
  const { waist, hip, neck, shoulder, stance, fabrics } = parts;
  const root = new Group();
  const body = attach(root, parts.torso, 0, waist);
  const skirt = attach(body, parts.skirt, 0, 0);
  const head = attach(body, parts.head, 0, neck);
  const arms = parts.arms.map((arm, index) => attach(body, arm, (index ? 1 : -1) * shoulder[0], shoulder[1]));
  const legs = parts.legs.map((leg, index) => attach(root, leg, (index ? 1 : -1) * stance, hip));
  const skates = legs.map((leg) => attach(leg, new Group(), 0, -hip - SKATE_HEIGHT, 0.5));
  const bouquet = new Group();
  bouquet.position.set(0, 1, 13);
  bouquet.visible = false;
  body.add(bouquet);

  const meshes = [parts.torso, parts.skirt, parts.head, ...parts.arms, ...parts.legs].filter((part) => part instanceof InstancedMesh);
  const paint = new Color();
  let height = 0;

  return {
    root,
    bouquet,
    meshes,
    getFabric(mesh: Object3D, index: number) {
      const color = (mesh.userData as Paintable).colors[index];
      return Object.keys(fabrics).find((name) => color in fabrics[name]);
    },
    dye(name: string, color: number) {
      const shades = fabrics[name];
      if (!shades) return;
      for (const mesh of meshes) {
        const { colors, lights } = mesh.userData as Paintable;
        colors.forEach((original, index) => {
          if (!(original in shades)) return;
          mesh.setColorAt(index, paint.set(getShade(color, shades[original])).multiplyScalar(lights[index]));
        });
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    },
    wearSkates(scheme: number) {
      const skate = buildSkate(scheme);
      for (const foot of skates) foot.clear().add(cloneMesh(skate));
      height = SKATE_HEIGHT;
    },
    tint(original: number, clothes: Clothes) {
      const fabric = Object.keys(clothes).find((name) => original in (fabrics[name] ?? {}));
      return fabric ? getShade(clothes[fabric], fabrics[fabric][original]) : original;
    },
    sketch() {
      root.updateMatrixWorld(true);
      const toDoll = root.matrixWorld.clone().invert();
      const matrix = new Matrix4();
      const point = new Vector3();
      return meshes.flatMap((mesh) =>
        (mesh.userData as Paintable).colors.map((color, index) => {
          mesh.getMatrixAt(index, matrix);
          point.setFromMatrixPosition(matrix).applyMatrix4(mesh.matrixWorld).applyMatrix4(toDoll);
          return { x: Math.round(point.x), y: Math.round(point.y), z: point.z, color };
        }),
      );
    },
    pose(time: number, walk: number, twirl: number) {
      const step = Math.sin(time * (height ? 6.5 : 11)) * walk;
      const lift = Math.sin(twirl * Math.PI);
      const hold = bouquet.visible && !twirl ? 1 : 0;
      body.position.y = waist + height + Math.abs(step) * 1.6 + Math.sin(time * 2.2) * 0.25 + lift * 9;
      body.rotation.z = step * 0.05;
      head.rotation.z = Math.sin(time * 1.4) * 0.05 - step * 0.05;
      skirt.scale.set(1 + lift * 0.18, 1 - lift * 0.16, 1 + lift * 0.18);
      skirt.rotation.x = step * 0.05;
      legs.forEach((leg, index) => {
        const side = index ? 1 : -1;
        leg.position.y = hip + height + lift * 9;
        leg.rotation.x = step * side * 0.65;
        leg.rotation.z = index ? lift * 0.5 : 0;
      });
      arms.forEach((arm, index) => {
        const side = index ? 1 : -1;
        arm.rotation.x = -hold * 0.95 - step * side * 0.5 * (1 - hold);
        arm.rotation.z = side * (0.62 - hold * 0.75 + lift * 1.95);
      });
    },
  };
}

export type Doll = ReturnType<typeof createDoll>;
