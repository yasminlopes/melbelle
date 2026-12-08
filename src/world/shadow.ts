import { DataTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

const SHADOW_PIXELS = 14;
const shadowPixels = Array.from({ length: SHADOW_PIXELS ** 2 }, (_, index) => {
  const middle = (SHADOW_PIXELS - 1) / 2;
  const isInside = Math.hypot((index % SHADOW_PIXELS) - middle, Math.floor(index / SHADOW_PIXELS) - middle) < SHADOW_PIXELS / 2;
  return [255, 255, 255, isInside ? 255 : 0];
});
const shadowTexture = new DataTexture(new Uint8Array(shadowPixels.flat()), SHADOW_PIXELS, SHADOW_PIXELS);
shadowTexture.needsUpdate = true;
const shadowMaterial = new MeshBasicMaterial({ color: 0x1d4a20, map: shadowTexture, transparent: true, opacity: 0.22, depthWrite: false });

export function createShadow(radius: number) {
  const shadow = new Mesh(new PlaneGeometry(radius * 2, radius * 2), shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.15;
  return shadow;
}
