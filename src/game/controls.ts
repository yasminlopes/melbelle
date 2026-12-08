import { Plane, Raycaster, Vector2, Vector3, type PerspectiveCamera } from 'three';
import { keepOut, WORLD_RADIUS } from '../world/map.ts';

interface Options {
  canvas: HTMLCanvasElement;
  camera: PerspectiveCamera;
  position: () => Vector3;
  isPlaying: () => boolean;
  onTouch: (raycaster: Raycaster, event: PointerEvent) => boolean;
  onJump: () => void;
}

const BODY = 10;
const ARRIVED = 2;
const KEYS: Record<string, [x: number, z: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  a: [-1, 0],
  d: [1, 0],
  w: [0, -1],
  s: [0, 1],
};

const toPointer = ({ clientX, clientY }: PointerEvent) => new Vector2((clientX / innerWidth) * 2 - 1, 1 - (clientY / innerHeight) * 2);

export function createControls({ canvas, camera, position, isPlaying, onTouch, onJump }: Options) {
  const raycaster = new Raycaster();
  const ground = new Plane(new Vector3(0, 1, 0), 0);
  const pressed = new Set<string>();
  const target = new Vector3();
  let pointer: Vector2 | null = null;
  let isWalking = false;

  function aim() {
    if (!pointer) return;
    raycaster.setFromCamera(pointer, camera);
    if (!raycaster.ray.intersectPlane(ground, target)) {
      target.copy(position()).addScaledVector(raycaster.ray.direction.clone().setY(0).normalize(), 200);
    }
    keepOut(target.clampLength(0, WORLD_RADIUS), BODY);
    isWalking = true;
  }

  function steer() {
    if (!pressed.size) return;
    const direction = new Vector3();
    for (const key of pressed) direction.add(new Vector3(KEYS[key][0], 0, KEYS[key][1]));
    isWalking = direction.length() > 0;
    if (isWalking) target.copy(position()).addScaledVector(direction.normalize(), 12).clampLength(0, WORLD_RADIUS);
  }

  function release() {
    aim();
    pointer = null;
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary) return;
    raycaster.setFromCamera(toPointer(event), camera);
    if (onTouch(raycaster, event)) return;
    canvas.setPointerCapture(event.pointerId);
    pointer = toPointer(event);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (pointer && event.isPrimary) pointer = toPointer(event);
  });
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  addEventListener('keydown', ({ key }) => {
    if (!isPlaying()) return;
    if (key === ' ' && document.activeElement === document.body) onJump();
    if (KEYS[key]) pressed.add(key);
  });
  addEventListener('keyup', ({ key }) => pressed.delete(key));
  addEventListener('blur', () => pressed.clear());

  return {
    getTarget() {
      aim();
      steer();
      if (isWalking && target.distanceTo(position().clone().setY(0)) <= ARRIVED) isWalking = false;
      return isWalking ? target : null;
    },
    stop() {
      isWalking = false;
      pointer = null;
      pressed.clear();
    },
  };
}
