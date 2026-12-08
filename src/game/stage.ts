import { Color, DirectionalLight, Fog, HemisphereLight, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import type { Mode } from './mode.ts';

const SKY = 0xbfe8f7;
const SLOW_FRAME = 0.036;
const LONG_PAUSE = 0.25;
const MIN_SHARPNESS = 1.1;

export function createStage(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 10, 1100);
  const sun = new DirectionalLight(0xfff3dd, 2.4);
  const focus = new Vector3();
  const look = new Vector3(0, 24, 0);
  let sharpness = Math.min(devicePixelRatio, 2);
  let frameTime = 0;

  scene.background = new Color(SKY);
  scene.fog = new Fog(SKY, 430, 980);
  sun.position.set(-50, 110, 90);
  scene.add(new HemisphereLight(0xffffff, 0xc9d9a8, 2.1), sun);
  camera.position.set(0, 90, 330);

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    renderer.setPixelRatio(sharpness);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width < height ? 42 : 34;
    camera.updateProjectionMatrix();
  }

  function getFollowShot(picked: number) {
    const isPortrait = camera.aspect < 1;
    const distance = (isPortrait ? 310 : 250) * (1 + Math.min(picked / 60, 1) * 0.15);
    return { height: distance * 0.4, distance: distance * 0.9, look: isPortrait ? 44 : 36 };
  }

  function getPosedShot(hasTitle: boolean) {
    if (camera.aspect < 1) return { height: 62, distance: Math.max(118 / camera.aspect, 215), look: 22 };
    return hasTitle && innerHeight > 480 ? { height: 62, distance: 235, look: 46 } : { height: 62, distance: 190, look: 26 };
  }

  addEventListener('resize', resize);
  resize();

  return {
    renderer,
    scene,
    camera,
    focus,
    film(elapsed: number, mode: Mode, subject: Vector3, picked: number) {
      const isFollowing = mode === 'play' || mode === 'paint';
      const shot = isFollowing ? getFollowShot(picked) : getPosedShot(mode === 'choose');
      const speed = 1 - Math.exp(-elapsed * (mode === 'play' ? 13 : 6));
      focus.lerp(subject, 1 - Math.exp(-elapsed * (isFollowing ? 9 : 5)));
      camera.position.lerp(new Vector3(focus.x, shot.height, focus.z + shot.distance), speed);
      camera.lookAt(look.lerp(new Vector3(focus.x, shot.look, focus.z), speed));
    },
    keepSmooth(seconds: number) {
      if (seconds > LONG_PAUSE) return;
      frameTime += (seconds - frameTime) * 0.02;
      if (frameTime < SLOW_FRAME || sharpness <= MIN_SHARPNESS) return;
      sharpness = Math.max(sharpness - 0.3, MIN_SHARPNESS);
      frameTime = 0;
      resize();
    },
    render: () => renderer.render(scene, camera),
  };
}
