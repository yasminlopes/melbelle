import { Group, type Mesh, type Object3D, type Vector3 } from 'three';
import type { Artwork } from '../artworks/artwork.ts';
import { advance, approach, JUST_STARTED } from '../core/motion.ts';
import { load, save } from '../core/storage.ts';
import { createVoxels } from '../core/voxels.ts';
import { createShadow } from '../world/shadow.ts';
import { follow, type Follower } from './follow.ts';

const FRIENDS = ['unicorn', 'bear', 'panda', 'doll'] as const;
export type FriendName = (typeof FRIENDS)[number];

interface Friend extends Follower {
  name: FriendName;
  root: Group;
  body: Mesh;
  shadow: Object3D;
  turn: number;
  side: number;
  walk: number;
  hop: number;
}

const SIZE = 0.56;
const DEPTH = 5;
const MANNERS = { gap: 31, patience: 1.4, room: 27, push: 6, body: 10 };

function buildFriend({ width, height, cells, palette }: Artwork) {
  const body = createVoxels();
  cells.forEach((color, index) => {
    if (!color) return;
    const [x, y] = [(index % width) - Math.round(width / 2), height - 2 - Math.floor(index / width)];
    for (let z = 0; z < DEPTH; z++) body.set(x, y, z, palette[color - 1]);
  });
  const mesh = body.toSolid();
  mesh.scale.setScalar(SIZE);
  return mesh;
}

export function createFriends(draw: (name: FriendName, scheme: number) => Artwork) {
  const group = new Group();
  const schemes = load<Partial<Record<FriendName, number>>>('friends', {});
  let friends: Friend[] = [];

  function add(name: FriendName, scheme: number, x: number, z: number) {
    const known = friends.find((friend) => friend.name === name);
    const body = buildFriend(draw(name, scheme));
    if (known) {
      known.root.remove(known.body);
      known.root.add(body);
      known.body = body;
      return known;
    }
    const root = new Group();
    const shadow = createShadow(11);
    root.position.set(x, 0, z);
    root.add(body);
    group.add(root, shadow);
    const friend: Friend = { name, root, body, shadow, turn: 0, side: 1, walk: 0, hop: 0, isChasing: false };
    friends = [...friends, friend];
    return friend;
  }

  for (const name of FRIENDS) {
    const scheme = schemes[name];
    if (scheme !== undefined) add(name, scheme, (friends.length % 2 ? 1 : -1) * (58 + friends.length * 8), -24);
  }

  return {
    group,
    invite(name: FriendName, scheme: number, { x, z }: Vector3) {
      add(name, scheme, x - 26, z + 22).hop = JUST_STARTED;
      schemes[name] = scheme;
      save('friends', schemes);
    },
    greet(target: Object3D) {
      const friend = friends.find(({ body }) => body === target);
      if (friend && !friend.hop) friend.hop = JUST_STARTED;
      return Boolean(friend);
    },
    update(elapsed: number, time: number, others: Vector3[]) {
      friends.forEach((friend, index) => {
        const { root, shadow } = friend;
        const ahead = friends.slice(0, index).map(({ root: { position } }) => position);
        const gap = follow(friend, ahead.at(-1) ?? others[others.length - 1], [...others, ...ahead], MANNERS, elapsed);
        if (friend.isChasing && Math.abs(gap.x) > 6) friend.side = Math.sign(gap.x);
        friend.hop = advance(friend.hop, elapsed * 1.5);
        friend.walk = approach(friend.walk, friend.isChasing ? 1 : 0, elapsed * 9);
        friend.turn = approach(friend.turn, friend.side * friend.walk * 0.55, elapsed * 7);
        const beat = time * 9 + index * 1.3;
        root.rotation.set(
          0,
          friend.turn + friend.hop * Math.PI * 2,
          Math.sin(beat) * 0.1 * friend.walk + Math.sin(time * 1.6 + index) * 0.025,
        );
        root.position.y = Math.abs(Math.sin(beat)) * 5 * friend.walk + Math.sin(friend.hop * Math.PI) * 16;
        shadow.position.set(root.position.x, 0.2, root.position.z);
      });
    },
  };
}
