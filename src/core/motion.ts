import { Group, type Object3D } from 'three';

export const JUST_STARTED = 0.001;

export const ease = (value: number) => value * value * (3 - 2 * value);

export const approach = (from: number, to: number, amount: number) => from + (to - from) * Math.min(amount, 1);

export const turnTo = (from: number, to: number, amount: number) =>
  from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * Math.min(amount, 1);

export const advance = (progress: number, step: number) => (progress && progress + step < 1 ? progress + step : 0);

export function attach(parent: Object3D, child: Object3D, x: number, y: number, z = 0) {
  const joint = new Group();
  joint.position.set(x, y, z);
  joint.add(child);
  parent.add(joint);
  return joint;
}
