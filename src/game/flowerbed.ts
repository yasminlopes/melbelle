import { Group, Vector3 } from 'three';
import { cloneMesh } from '../core/voxels.ts';
import type { FlowerKind } from '../world/flower-kinds.ts';
import { isFree, WORLD_RADIUS } from '../world/map.ts';
import { createShadow } from '../world/shadow.ts';
import type { Girls } from './girls.ts';

interface Flower {
  root: Group;
  kind: number;
  age: number;
}

const FLOWERS = 22;
const REACH = 230;
const GAP = 30;
const ATTEMPTS = 60;
const FAVORITE_CHANCE = 0.35;
const GROW_SECONDS = 0.6;

export function createFlowerbed(kinds: FlowerKind[], girls: Girls, getFavorite: (spot: Vector3) => number | null) {
  const group = new Group();
  let flowers: Flower[] = [];

  function remove(gone: Flower[]) {
    if (!gone.length) return;
    group.remove(...gone.map(({ root }) => root));
    flowers = flowers.filter((flower) => !gone.includes(flower));
  }

  function findSpot(isStart: boolean) {
    const { doll, facing } = girls.getLeader();
    const { position } = doll.root;
    const taken = [...girls.getPositions(), ...flowers.map(({ root }) => root.position)];
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const isAnywhere = isStart || attempt > ATTEMPTS / 2;
      const angle = facing + (Math.random() - 0.5) * (isAnywhere ? Math.PI * 2 : 2.4);
      const distance = (isStart ? 34 : 70) + Math.random() * 130;
      const spot = new Vector3(position.x + Math.sin(angle) * distance, 0, position.z + Math.cos(angle) * distance);
      const isOpen = spot.length() < WORLD_RADIUS - 8 && isFree(spot, 12);
      if (isOpen && taken.every((other) => other.distanceTo(spot) > GAP)) return spot;
    }
    return null;
  }

  function plant(isStart = false, delay = 0) {
    const spot = findSpot(isStart);
    if (!spot) return;
    const favorite = Math.random() < FAVORITE_CHANCE ? getFavorite(spot) : null;
    const kind = favorite ?? Math.floor(Math.random() * kinds.length);
    const root = new Group();
    root.add(cloneMesh(kinds[kind].mesh), createShadow(7));
    root.position.copy(spot);
    group.add(root);
    flowers.push({ root, kind, age: -delay });
  }

  return {
    group,
    replant() {
      remove(flowers);
      for (let index = 0; index < FLOWERS; index++) plant(true, index * 0.05);
    },
    tend() {
      const { position } = girls.getLeader().doll.root;
      remove(flowers.filter(({ root }) => root.position.distanceTo(position) > REACH));
      if (flowers.length < FLOWERS) plant();
    },
    grow(elapsed: number, time: number) {
      for (const flower of flowers) {
        flower.age += elapsed;
        const grown = Math.min(Math.max(flower.age / GROW_SECONDS, 0.001), 1);
        flower.root.scale.setScalar(grown * (1 + Math.sin(grown * Math.PI) * 0.25) * 1.15);
        flower.root.rotation.z = Math.sin(time / 0.7 + flower.root.position.x) * 0.06;
      }
    },
    collect(positions: Vector3[], distance: number) {
      const isNear = ({ root }: Flower) => positions.some((position) => position.distanceTo(root.position) < distance);
      const collected = flowers.filter((flower) => flower.age > GROW_SECONDS && isNear(flower));
      remove(collected);
      return collected.map(({ kind }) => kind);
    },
  };
}
