import type { Object3D, Vector3 } from 'three';
import { keepOut } from '../world/map.ts';

const SPEED = 160;

export interface Follower {
  root: Object3D;
  isChasing: boolean;
}

interface Manners {
  gap: number;
  patience: number;
  room: number;
  push: number;
  body: number;
}

export function follow(follower: Follower, leader: Vector3, others: Vector3[], manners: Manners, elapsed: number) {
  const { position } = follower.root;
  const gap = leader.clone().sub(position).setY(0);
  if (gap.length() > manners.gap * manners.patience) follower.isChasing = true;
  if (gap.length() < manners.gap) follower.isChasing = false;
  if (follower.isChasing) position.add(gap.clone().setLength(Math.min(SPEED, gap.length() * 2) * elapsed));
  for (const other of others) {
    const away = position.clone().sub(other).setY(0);
    const overlap = manners.room - away.length();
    if (overlap <= 0) continue;
    if (away.length() < 0.1) away.set(1, 0, 1);
    position.add(away.setLength(overlap * Math.min(elapsed * manners.push, 1)));
  }
  keepOut(position, manners.body, elapsed);
  return gap;
}
