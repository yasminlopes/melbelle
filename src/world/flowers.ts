import { mix } from '../core/color.ts';
import type { Voxels } from '../core/voxels.ts';

export type Vector = [x: number, y: number, z: number];

export interface Spot {
  center: Vector;
  normal: Vector;
  twist: number;
}

type Paint = (distance: number, angle: number, height: number) => number | null;

export const LEAF = 0x4c8f35;
export const LEAF_DARK = 0x1f5226;
export const LEAF_LIGHT = 0x8cc152;

const cross = ([a, b, c]: Vector, [d, e, f]: Vector): Vector => [b * f - c * e, c * d - a * f, a * e - b * d];
const dot = ([a, b, c]: Vector, [d, e, f]: Vector) => a * d + b * e + c * f;
const normalize = (vector: Vector) => {
  const length = Math.hypot(...vector);
  return vector.map((value) => value / length) as Vector;
};

export const toSpot = (center: Vector, direction: Vector, twist: number): Spot => ({
  center,
  normal: normalize(direction),
  twist,
});

function paintAround(grid: Voxels, { center, normal, twist }: Spot, reach: number, paint: Paint) {
  const side = normalize(cross(normal, Math.abs(normal[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
  const up = cross(side, normal);
  const [cx, cy, cz] = center.map(Math.round);
  for (let x = cx - reach; x <= cx + reach; x++) {
    for (let y = cy - reach; y <= cy + reach; y++) {
      for (let z = cz - reach; z <= cz + reach; z++) {
        const offset: Vector = [x - center[0], y - center[1], z - center[2]];
        const [a, b] = [dot(offset, side), dot(offset, up)];
        const color = paint(Math.hypot(a, b), Math.atan2(b, a) + twist, dot(offset, normal));
        if (color !== null) grid.set(x, y, z, color);
      }
    }
  }
}

export function plantRose(grid: Voxels, spot: Spot, radius: number, [heart, edge]: [number, number]) {
  paintAround(grid, spot, Math.ceil(radius * 1.5), (distance, angle, height) => {
    const ruffle = radius * (1 + 0.07 * Math.sin(angle * 5) + 0.04 * Math.sin(angle * 9 + 2));
    if (distance > ruffle) return null;
    const ratio = distance / radius;
    const turn = angle / (2 * Math.PI);
    const layer = (((distance / 2.5 + turn * 2) % 1) + 1) % 1;
    const dome = radius * 0.72 * Math.sqrt(Math.max(1 - ratio ** 2 * 0.94, 0));
    const hollow = distance < 1.7 ? 2 : 0;
    const top = dome + layer * 1.9 - hollow;
    if (height > top || height < top - 4.5) return null;
    return mix(heart, edge, ratio * 0.85 + layer * 0.42 - 0.2);
  });
}

export function plantWhiteRose(grid: Voxels, spot: Spot, radius: number) {
  paintAround(grid, spot, Math.ceil(radius * 1.45), (distance, angle, height) => {
    const lobe = Math.abs(Math.cos(angle * 2.5));
    const ratio = distance / (radius * (0.88 + 0.14 * lobe));
    if (ratio > 1) return null;
    const spiral = distance / (1.9 + ratio * 1.7) + angle / (2 * Math.PI) + Math.sin(angle * 3) * 0.16;
    const petal = ((spiral % 1) + 1) % 1;
    const bowl = ratio < 0.62 ? (0.62 - ratio) * radius * 0.3 : 0;
    const top = radius * 0.66 * Math.sqrt(1 - ratio ** 2 * 0.9) + petal * 3 - bowl;
    const bottom = -radius * 0.85 * Math.sqrt(1 - ratio ** 2);
    if (height > top || height < bottom) return null;
    if (height < top - 3.2) return mix(0xfbfaf0, 0xcfd8ae, -height / radius + (1 - lobe) * 0.15);
    const depth = (1 - petal) * (1.1 - ratio * 0.75);
    return mix(0xfffef8, ratio < 0.25 ? 0xedb98c : 0xf2d06a, depth * 1.05);
  });
}

export function plantDaisy(grid: Voxels, spot: Spot, radius: number, [petal, center]: [number, number], petals: number) {
  paintAround(grid, spot, Math.ceil(radius * 1.4), (distance, angle, height) => {
    const middle = radius * 0.29;
    if (distance < middle) {
      const top = 4.2 - (distance / middle) ** 2 * 1.2;
      return height < top && height > -1 ? mix(center, 0xffffff, distance < middle * 0.4 ? 0.12 : 0) : null;
    }
    const wave = Math.abs(Math.cos((angle * petals) / 2));
    if (distance > radius * (0.5 + 0.5 * wave ** 0.55)) return null;
    const top = 2.6 + Math.sin((distance / radius) * Math.PI) * 1.3 - (1 - wave) * 1.4;
    if (height > top || height < top - 2) return null;
    return mix(petal, 0x8d9a78, (1 - wave) * 0.3 + (1 - distance / radius) * 0.12);
  });
}

export function plantSunflower(grid: Voxels, spot: Spot, radius: number) {
  const middle = radius * 0.4;
  paintAround(grid, spot, Math.ceil(radius * 1.2), (distance, angle, height) => {
    const curve = distance ** 2 / 70;
    if (distance < middle) {
      const top = 5 - (distance / middle - 0.75) ** 2 * 2.5 - curve;
      if (height > top || height < top - 5) return null;
      const seed = Math.sin(angle * 8 + distance * 2.2) * Math.sin(angle * 8 - distance * 2.2);
      return mix(distance < middle * 0.45 ? 0x3a2410 : 0x5b3314, 0xa8651f, seed > 0.25 ? 0.5 : 0);
    }
    const ratio = (distance - middle) / (radius - middle);
    const getPetal = (shift: number) => Math.abs(Math.cos(angle * 7 + shift));
    const front = getPetal(0);
    const isFront = ratio < 0.9 && front > 0.28 + ratio ** 2 * 0.7;
    const isBack = ratio < 1 && getPetal(Math.PI / 2) > 0.2 + ratio ** 3 * 0.75;
    if (!isFront && !isBack) return null;
    const top = (isFront ? 4.2 : 2.6) + Math.sin(ratio * Math.PI) * 1.2 - curve;
    if (height > top || height < top - 2) return null;
    return isFront ? mix(0xe98606, 0xffc21f, ratio * 1.2 + front * 0.2) : mix(0xcf7204, 0xf4a512, ratio);
  });
}

export function plantPompon(grid: Voxels, spot: Spot, radius: number) {
  paintAround(grid, spot, Math.ceil(radius * 1.4), (distance, angle, height) => {
    const ratio = distance / radius;
    const petal = Math.abs(Math.cos(angle * 6 + Math.floor(distance / 2) * 0.9));
    if (ratio > 0.78 + petal * 0.22) return null;
    const top = radius * 0.6 * Math.sqrt(1 - Math.min(ratio, 1) ** 2) + petal * 0.9;
    if (height > top || height < top - 3) return null;
    return distance < 1.3 ? 0xe3e6a0 : mix(0xffffff, 0xb9c4a4, (1 - petal) * 0.45);
  });
}

export function plantTulip(grid: Voxels, spot: Spot, color: number) {
  paintAround(grid, spot, 22, (distance, angle, height) => {
    if (height < -2 || height > 19) return null;
    const budRatio = (height - 7) / 11;
    if (budRatio < 0) return distance < 1.3 ? LEAF_LIGHT : null;
    const width = 4 * Math.sin(Math.PI * (0.2 + budRatio * 0.66)) ** 0.7;
    const tip = 17 + Math.cos(angle * 3) * 1.8;
    if (distance > width || height > tip || (height > 14 && distance < width - 1.6)) return null;
    return mix(mix(color, 0x000000, 0.22), mix(color, 0xffffff, 0.18), budRatio + Math.cos(angle * 3) * 0.2);
  });
}

export function plantLeaf(grid: Voxels, spot: Spot, length: number, [base, tip] = [LEAF, LEAF_LIGHT]) {
  paintAround(grid, spot, length + 4, (distance, angle, height) => {
    const along = distance * Math.cos(angle);
    const across = Math.abs(distance * Math.sin(angle));
    if (along < 0 || along > length) return null;
    const ratio = along / length;
    if (across > Math.sin(Math.PI * ratio ** 0.8) * length * 0.28 + 0.4) return null;
    const top = 2.4 + Math.sin(ratio * Math.PI * 0.8) * 3 + across * 0.4;
    if (height > top || height < top - 1.5) return null;
    return across < 0.6 ? tip : mix(base, tip, ratio * 0.6);
  });
}

export function plantSprig(grid: Voxels, { center, normal }: Spot, height: number, color: number) {
  const at = (distance: number) => center.map((value, axis) => Math.round(value + normal[axis] * distance)) as Vector;
  for (let step = 0; step < height; step++) grid.set(...at(step), LEAF_LIGHT);
  const [x, y, z] = at(height);
  for (const [dx, dy, dz] of [
    [0, 0, 0],
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]) {
    grid.set(x + dx, y + dy, z + dz, color);
  }
}
