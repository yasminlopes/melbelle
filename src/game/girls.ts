import { Group, Vector3, type Object3D } from 'three';
import { createBallerina } from '../characters/ballerina.ts';
import type { Clothes, Doll } from '../characters/doll.ts';
import { createToddler } from '../characters/toddler.ts';
import { advance, approach, ease, JUST_STARTED, turnTo } from '../core/motion.ts';
import { load, save } from '../core/storage.ts';
import { keepOut } from '../world/map.ts';
import { createShadow } from '../world/shadow.ts';

export interface Girl {
  doll: Doll;
  shadow: Object3D;
  clothes: Clothes;
  storageKey: string;
  side: number;
  turns: number;
  tempo: number;
  facing: number;
  walk: number;
}

const SPEED = 82;
const FOLLOW_SPEED = 102;
const FOLLOW_GAP = 34;
const SKATE_BOOST = 1.35;
const BODY = 10;
const STAGE_X = 23;
const TWIRL_SECONDS = 1.5;
const COPY_DELAY = 0.16;

function createGirl(doll: Doll, shadowSize: number, details: Pick<Girl, 'storageKey' | 'side' | 'turns' | 'tempo'>): Girl {
  const clothes = load<Clothes>(details.storageKey, {});
  for (const [fabric, color] of Object.entries(clothes)) doll.dye(fabric, color);
  doll.root.position.x = details.side * STAGE_X;
  doll.pose(0, 0, 0);
  return { doll, shadow: createShadow(shadowSize), clothes, facing: 0, walk: 0, ...details };
}

export function createGirls() {
  const toddler = createGirl(createToddler(), 11, { storageKey: 'clothes-0', side: -1, turns: -2, tempo: 1.25 });
  const ballerina = createGirl(createBallerina(), 15, { storageKey: 'clothes-1', side: 1, turns: 3, tempo: 1 });
  const all = [toddler, ballerina];
  const group = new Group();
  let leader = ballerina;
  let follower = toddler;
  let twirl = 0;
  let boost = 1;
  let isChasing = false;

  for (const { doll, shadow } of all) group.add(doll.root, shadow);

  function wearSkates(scheme: number) {
    boost = SKATE_BOOST;
    for (const { doll } of all) doll.wearSkates(scheme);
  }

  function head(girl: Girl, elapsed: number, gap: Vector3 | null, calm: number) {
    girl.walk = approach(girl.walk, gap ? 1 : 0, elapsed * 12);
    girl.facing = turnTo(girl.facing, gap ? Math.atan2(gap.x, gap.z) : 0, elapsed * (gap ? 10 : calm));
  }

  const savedSkates = load<number | null>('skates', null);
  if (savedSkates !== null) wearSkates(savedSkates);

  return {
    group,
    toddler,
    ballerina,
    all,
    getLeader: () => leader,
    getPositions: () => [leader, follower].map(({ doll }) => doll.root.position),
    isTwirling: () => twirl > 0,
    twirl() {
      if (!twirl) twirl = JUST_STARTED;
    },
    lead(girl: Girl) {
      if (girl !== leader) [leader, follower] = [girl, leader];
    },
    dress(girl: Girl, outfit: Clothes) {
      Object.assign(girl.clothes, outfit);
      for (const [fabric, color] of Object.entries(outfit)) girl.doll.dye(fabric, color);
      save(girl.storageKey, girl.clothes);
    },
    giveSkates(scheme: number) {
      wearSkates(scheme);
      save('skates', scheme);
    },
    walk(elapsed: number, target: Vector3 | null) {
      const { position } = leader.doll.root;
      const gap = target && !twirl ? target.clone().sub(position).setY(0) : null;
      head(leader, elapsed, gap, 2);
      if (gap) keepOut(position.add(gap.setLength(Math.min(SPEED * boost * elapsed, gap.length()))), BODY, elapsed * 0.8);
    },
    follow(elapsed: number) {
      const { position } = follower.doll.root;
      const gap = leader.doll.root.position.clone().sub(position).setY(0);
      const distance = gap.length();
      const room = FOLLOW_GAP * 0.8;
      if (distance > FOLLOW_GAP * 1.35) isChasing = true;
      if (distance < FOLLOW_GAP) isChasing = false;
      const isRunning = isChasing && !twirl;
      head(follower, elapsed, isRunning ? gap : null, 2.5);
      if (isRunning) position.add(gap.clone().setLength(FOLLOW_SPEED * boost * elapsed));
      if (distance < room) {
        const away = distance > 0.1 ? gap.clone().negate() : new Vector3(-1, 0, 0);
        position.add(away.setLength((room - distance) * Math.min(elapsed * 8, 1)));
      }
      keepOut(position, BODY, elapsed * 0.8);
    },
    standAt(elapsed: number, { x, z }: Vector3) {
      for (const girl of all) {
        girl.doll.root.position.lerp(new Vector3(x + girl.side * STAGE_X, 0, z), 1 - Math.exp(-elapsed * 7));
        girl.facing = turnTo(girl.facing, girl.side * -0.12, elapsed * 6);
        girl.walk = approach(girl.walk, 0, elapsed * 12);
      }
    },
    update(elapsed: number, time: number, isHoldingFlowers: boolean) {
      twirl = advance(twirl, elapsed / TWIRL_SECONDS);
      all.forEach((girl, index) => {
        const { doll, shadow, facing, walk, turns, tempo } = girl;
        const spin = girl === leader ? twirl : Math.max(twirl - COPY_DELAY, 0) / (1 - COPY_DELAY);
        doll.root.rotation.y = facing + ease(spin) * Math.PI * 2 * turns;
        doll.bouquet.visible = isHoldingFlowers && girl === leader;
        doll.pose(time * tempo + index * 2, walk, spin);
        shadow.position.set(doll.root.position.x, 0.2, doll.root.position.z);
      });
    },
  };
}

export type Girls = ReturnType<typeof createGirls>;
