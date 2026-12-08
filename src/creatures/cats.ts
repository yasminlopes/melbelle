import { Group, type Object3D, type Vector3 } from 'three';
import { COATS, type Coat } from '../artworks/cat.ts';
import { advance, approach, attach, JUST_STARTED, turnTo } from '../core/motion.ts';
import { load, save } from '../core/storage.ts';
import { createVoxels, fillBox } from '../core/voxels.ts';
import { createShadow } from '../world/shadow.ts';
import { follow, type Follower } from './follow.ts';

interface Cat extends Follower {
  root: Group;
  head: Group;
  tail: Group;
  legs: Group[];
  shadow: Object3D;
  facing: number;
  walk: number;
  hop: number;
}

const INK = 0x3a232e;
const PINK = 0xf57fb5;
const MANNERS = { gap: 25, patience: 1.5, room: 21, push: 7, body: 7 };

const buildBody = ({ main, stripe, belly }: Coat) =>
  fillBox([5, 5, 9], (x, y, z) => {
    if (Math.hypot(x / 4.6, y / 4.4, z / 8.6) > 1) return null;
    if (y < -2) return belly;
    return z % 4 === 0 && y > 0 ? stripe : main;
  }).toSolid();

function buildHead({ main, stripe, belly, eyes }: Coat) {
  const head = fillBox([8, 11, 7], (x, y, z) => {
    const side = Math.abs(x);
    if (y > 3 && y < 10 && Math.abs(z) < 2 && Math.abs(side - 5) < (10 - y) * 0.42)
      return z === 1 && Math.abs(side - 5) < (8 - y) * 0.4 ? PINK : main;
    if ((side / 7.4) ** 2.4 + (Math.abs(y) / 6) ** 2.4 + (Math.abs(z) / 5.6) ** 2.4 > 1) return null;
    if (z > 2 && Math.hypot(x / 3.6, (y + 3) / 2.6) < 1) return belly;
    return y > 3 && (side === 0 || side === 3) ? stripe : main;
  });
  for (const side of [-1, 1]) {
    for (let y = -1; y <= 1; y++) head.paintFront(4 * side, y, y === 1 ? eyes : INK);
    for (let y = -1; y <= 1; y++) head.paintFront(3 * side, y, side > 0 && y === 1 ? 0xffffff : INK);
    head.paintFront(side, -4, INK);
    head.paintFront(2 * side, -3, INK);
    head.paintFront(6 * side, -2, PINK);
  }
  head.paintFront(0, -2, PINK);
  head.paintFront(0, -3, INK);
  for (const x of [-3, -2, -1, 0, 1, 2, 3])
    for (let y = -Math.abs(x); y <= Math.abs(x); y++) if (Math.abs(y) < 3) head.set(x, -7 + y, 5, x ? PINK : 0xc9487f);
  return head.toSolid();
}

function buildTail({ main, stripe, belly }: Coat) {
  const tail = createVoxels();
  for (let step = 0; step < 14; step++) {
    const [y, z] = [Math.round(step * 0.95), Math.round(-Math.sin(step * 0.22) * 4)];
    for (const [dx, dz] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      tail.set(dx, y, z + dz, step > 10 ? belly : step % 4 === 0 ? stripe : main);
  }
  return tail.toSolid();
}

const buildLeg = ({ main, belly }: Coat) =>
  fillBox([2, 6, 2], (x, y, z) => (y <= 0 && Math.hypot(x, z) < 1.8 ? (y < -4 ? belly : main) : null)).toSolid();

function createCat(coat: Coat): Cat {
  const root = new Group();
  attach(root, buildBody(coat), 0, 9.5, 0);
  return {
    root,
    head: attach(root, buildHead(coat), 0, 16, 8),
    tail: attach(root, buildTail(coat), 0, 11, -8),
    legs: [
      [-2.6, 5],
      [2.6, 5],
      [-2.6, -5],
      [2.6, -5],
    ].map(([x, z]) => attach(root, buildLeg(coat), x, 6.5, z)),
    shadow: createShadow(9),
    facing: 0.4,
    walk: 0,
    hop: 0,
    isChasing: false,
  };
}

export function createCats() {
  const group = new Group();
  const coats = load<number[]>('cats', []);
  const cats: Cat[] = [];

  function add(coat: number, x: number, z: number) {
    const cat = createCat(COATS[coat]);
    cat.root.position.set(x, 0, z);
    cats.push(cat);
    group.add(cat.root, cat.shadow);
    return cat;
  }
  coats.forEach((coat, index) => add(coat, (index % 2 ? 1 : -1) * (50 + index * 8), 12));

  return {
    group,
    getPositions: () => cats.map(({ root }) => root.position),
    adopt(scheme: number, { x, z }: Vector3) {
      const coat = scheme % COATS.length;
      const cat = coats.includes(coat) ? cats[coats.indexOf(coat)] : add(coat, x, z + 24);
      if (!coats.includes(coat)) coats.push(coat);
      cat.hop = JUST_STARTED;
      save('cats', coats);
    },
    pet(target: Object3D) {
      const cat = cats.find(({ root }) => {
        let parent: Object3D | null = target;
        while (parent && parent !== root) parent = parent.parent;
        return parent;
      });
      if (cat && !cat.hop) cat.hop = JUST_STARTED;
      return Boolean(cat);
    },
    update(elapsed: number, time: number, girls: Vector3[]) {
      cats.forEach((cat, index) => {
        const { root, head, tail, legs, shadow } = cat;
        const ahead = cats.slice(0, index).map(({ root: { position } }) => position);
        const gap = follow(cat, ahead.at(-1) ?? girls[girls.length - 1], [...girls, ...ahead], MANNERS, elapsed);
        const heading = cat.isChasing ? Math.atan2(gap.x, gap.z) : 0.5 * (index % 2 ? -1 : 1);
        cat.hop = advance(cat.hop, elapsed * 1.7);
        cat.walk = approach(cat.walk, cat.isChasing ? 1 : 0, elapsed * 10);
        cat.facing = turnTo(cat.facing, heading, elapsed * (cat.isChasing ? 9 : 2));
        root.rotation.y = cat.facing;
        root.position.y = Math.sin(cat.hop * Math.PI) * 15 + Math.abs(Math.sin(time * 13)) * cat.walk;
        head.rotation.z = Math.sin(time * 1.1 + index) * 0.12;
        tail.rotation.z = Math.sin(time * 2.6 + index) * 0.4;
        legs.forEach(
          (leg, at) =>
            (leg.rotation.x =
              Math.sin(time * 13 + (at === 0 || at === 3 ? 0 : Math.PI)) * 0.7 * cat.walk - Math.sin(cat.hop * Math.PI) * 0.6),
        );
        shadow.position.set(root.position.x, 0.2, root.position.z);
      });
    },
  };
}
