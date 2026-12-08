import type { Vector3 } from 'three';

export const WORLD_RADIUS = 340;

export const POND = { x: -150, z: -80, radius: 52 };
export const HOUSE = { x: 150, z: -135, radius: 42 };
export const GROVE = { x: 175, z: 130, radius: 13 };
export const RAINBOW = { x: -10, z: -262 };
export const MEADOW = { x: -165, z: 165 };
export const PLACES = [POND, HOUSE, GROVE, RAINBOW, MEADOW];

export interface Spot {
  x: number;
  z: number;
}

interface Obstacle extends Spot {
  radius: number;
}

const obstacles: Obstacle[] = [POND, HOUSE];

export const addObstacle = (obstacle: Obstacle) => obstacles.push(obstacle);

export const isFree = (spot: Spot, margin: number) =>
  obstacles.every(({ x, z, radius }) => Math.hypot(spot.x - x, spot.z - z) > radius + margin);

export function keepOut(position: Vector3, margin: number, slide = 0) {
  for (const { x, z, radius } of obstacles) {
    const [dx, dz] = [position.x - x, position.z - z];
    const overlap = radius + margin - Math.hypot(dx, dz);
    if (overlap <= 0) continue;
    const angle = Math.atan2(dz, dx) + slide;
    position.x = x + Math.cos(angle) * (radius + margin);
    position.z = z + Math.sin(angle) * (radius + margin);
  }
  return position;
}

export function getPathDistance(x: number, z: number) {
  return Math.min(
    ...PLACES.map((place) => {
      const length = Math.hypot(place.x, place.z);
      const along = Math.min(Math.max((x * place.x + z * place.z) / length, 0), length);
      const bend = Math.sin((along / length) * Math.PI * 2) * 16;
      const [cx, cz] = [(place.x * along - place.z * bend) / length, (place.z * along + place.x * bend) / length];
      return Math.hypot(x - cx, z - cz);
    }),
  );
}

export function getFlowerZone({ x, z }: Spot) {
  const distances = [HOUSE, MEADOW, RAINBOW, GROVE, POND].map((place) => Math.hypot(x - place.x, z - place.z));
  const nearest = Math.min(...distances);
  return nearest < 120 ? distances.indexOf(nearest) : null;
}
