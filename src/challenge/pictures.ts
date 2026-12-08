import { Color, DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, Vector2, type Mesh, type WebGLRenderer } from 'three';
import { cloneMesh } from '../core/voxels.ts';

const SIZE = 160;

export function takePictures(renderer: WebGLRenderer, models: Mesh[]) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 1, 200);
  const light = new DirectionalLight(0xfff3dd, 2.4);
  light.position.set(-20, 40, 50);
  camera.position.set(0, 24, 54);
  camera.lookAt(0, 12.5, 0);
  scene.background = new Color(0xffffff);
  scene.add(new HemisphereLight(0xffffff, 0xc9d9a8, 2.1), light);
  const ratio = renderer.getPixelRatio();
  const size = renderer.getSize(new Vector2());
  renderer.setPixelRatio(1);
  renderer.setSize(SIZE, SIZE, false);
  const pictures = models.map((model) => {
    const flower = cloneMesh(model);
    scene.add(flower);
    renderer.render(scene, camera);
    scene.remove(flower);
    return renderer.domElement.toDataURL();
  });
  renderer.setPixelRatio(ratio);
  renderer.setSize(size.x, size.y, false);
  return pictures;
}
