import { Vector3, type Raycaster } from 'three';
import type { ArtworkName } from '../artworks/artwork.ts';
import { createCatalog } from '../artworks/catalog.ts';
import { BALLERINA_OUTFITS, TODDLER_OUTFITS } from '../artworks/portraits.ts';
import { pick } from '../artworks/shapes.ts';
import { createChallenge } from '../challenge/challenge.ts';
import { takePictures } from '../challenge/pictures.ts';
import { createButton, find, onClick } from '../core/dom.ts';
import { playMeow, playNote, playParty } from '../core/sound.ts';
import { createButterflies } from '../creatures/butterflies.ts';
import { createCats } from '../creatures/cats.ts';
import { createFriends } from '../creatures/friends.ts';
import { createPainter } from '../paint/painter.ts';
import { createPalette } from '../ui/palette.ts';
import { createClouds } from '../world/clouds.ts';
import { createFlowerKinds } from '../world/flower-kinds.ts';
import { getFlowerZone } from '../world/map.ts';
import { createWorld } from '../world/world.ts';
import { createBouquet } from './bouquet.ts';
import { createConfetti } from './confetti.ts';
import { createControls } from './controls.ts';
import { createFlowerbed } from './flowerbed.ts';
import { createGirls, type Girl } from './girls.ts';
import type { Mode } from './mode.ts';
import { createScore } from './score.ts';
import { createStage } from './stage.ts';
import { createWardrobe } from './wardrobe.ts';

const PICK_DISTANCE = 20;
const CAREFUL_DISTANCE = 13;
const TOUCH_HEIGHT = 34;
const TOUCH_RADIUS = 44;

export function createGame(names: string[]) {
  const canvas = find<HTMLCanvasElement>('#garden');
  const stage = createStage(canvas);
  const { world, update: updateWorld } = createWorld();
  const { clouds, drift } = createClouds();
  const girls = createGirls();
  const drawArtwork = createCatalog(girls.toddler.doll, girls.ballerina.doll);
  const butterflies = createButterflies();
  const cats = createCats();
  const friends = createFriends(drawArtwork);
  const confetti = createConfetti();
  const kinds = createFlowerKinds();
  const meshes = kinds.map(({ mesh }) => mesh);
  const pictures = takePictures(stage.renderer, meshes);
  const bouquet = createBouquet(meshes);
  const wardrobe = createWardrobe(girls);
  const palette = createPalette(dyeClothes);
  const score = createScore();
  const posingSpot = new Vector3();
  let mode: Mode = 'choose';
  let savedBouquet: number[] = [];

  const getPosition = () => girls.getLeader().doll.root.position;
  const isEasy = () => girls.getLeader() === girls.toddler;

  const challenge = createChallenge(
    kinds.map(({ name }, index) => ({ name, picture: pictures[index] })),
    () => resetFlowers([]),
    () => resetFlowers(savedBouquet),
  );
  const flowerbed = createFlowerbed(kinds, girls, (spot) => (challenge.isOpen() ? challenge.getKind() : getFlowerZone(spot)));
  const painter = createPainter(drawArtwork, bringToLife);
  const controls = createControls({
    canvas,
    camera: stage.camera,
    position: getPosition,
    isPlaying: () => mode === 'play' && !challenge.isWaiting(),
    onTouch: touch,
    onJump: girls.twirl,
  });

  function resetFlowers(held: number[]) {
    bouquet.replace(held);
    flowerbed.replant();
  }

  function setMode(next: Mode) {
    if (mode === 'play') posingSpot.copy(getPosition());
    mode = next;
    document.body.dataset.mode = next;
    controls.stop();
  }

  function play(girl: Girl) {
    girls.lead(girl);
    girl.doll.bouquet.add(bouquet.group);
    girls.twirl();
    playParty();
    setMode('play');
  }

  function celebrate() {
    girls.twirl();
    confetti.burst(getPosition());
  }

  function bringToLife(name: ArtworkName, scheme: number) {
    setMode('play');
    confetti.burst(getPosition());
    switch (name) {
      case 'cat':
        cats.adopt(scheme, getPosition());
        playMeow();
        break;
      case 'butterfly':
        butterflies.add(scheme);
        break;
      case 'skates':
        girls.giveSkates(scheme);
        girls.twirl();
        break;
      case 'toddler':
        girls.dress(girls.toddler, pick(TODDLER_OUTFITS, scheme));
        girls.twirl();
        break;
      case 'ballerina':
        girls.dress(girls.ballerina, pick(BALLERINA_OUTFITS, scheme));
        girls.twirl();
        break;
      default:
        friends.invite(name, scheme, getPosition());
    }
  }

  function pickFlower(kind: number) {
    if (challenge.isOpen()) {
      const result = challenge.pick(kind);
      if (result === 'wrong') return;
      bouquet.add(kind);
      playNote(bouquet.getKinds().length % 8);
      if (result === 'won') celebrate();
      return;
    }
    playNote(score.getPicked() % 8);
    bouquet.add(kind);
    if (!score.add()) return;
    celebrate();
    playParty();
  }

  function dyeClothes(color: number) {
    wardrobe.dye(color);
    playNote(2);
    playNote(4, 0.1);
  }

  function touchGirl(raycaster: Raycaster) {
    const [hit] = raycaster.intersectObjects(
      girls.all.flatMap(({ doll }) => doll.meshes),
      false,
    );
    const girl = hit && girls.all.find(({ doll }) => doll.meshes.some((mesh) => mesh === hit.object));
    if (!girl) return;
    if (mode === 'choose') {
      play(girl);
      return;
    }
    wardrobe.select(girl, girl.doll.getFabric(hit.object, hit.instanceId!));
    dyeClothes(palette.getColor());
  }

  function isOnLeader({ clientX, clientY }: PointerEvent) {
    const center = getPosition().clone().setY(TOUCH_HEIGHT).project(stage.camera);
    const [x, y] = [((center.x + 1) / 2) * innerWidth, ((1 - center.y) / 2) * innerHeight];
    return Math.hypot(x - clientX, y - clientY) < TOUCH_RADIUS;
  }

  function touch(raycaster: Raycaster, event: PointerEvent) {
    if (challenge.isWaiting()) return true;
    if (mode !== 'play') {
      touchGirl(raycaster);
      return true;
    }
    const [cat] = raycaster.intersectObject(cats.group);
    if (cat && cats.pet(cat.object)) {
      playMeow();
      return true;
    }
    const [friend] = raycaster.intersectObject(friends.group);
    if (friend && friends.greet(friend.object)) {
      playNote(5);
      playNote(7, 0.12);
      return true;
    }
    if (!isOnLeader(event)) return false;
    controls.stop();
    girls.twirl();
    playNote(4);
    playNote(6, 0.12);
    return true;
  }

  function collectFlowers() {
    const positions = challenge.isOpen() ? [getPosition()] : girls.getPositions();
    for (const kind of flowerbed.collect(positions, challenge.isOpen() ? CAREFUL_DISTANCE : PICK_DISTANCE)) {
      if (!challenge.isWaiting()) pickFlower(kind);
    }
  }

  function moveGirls(elapsed: number) {
    if (mode === 'play') {
      if (challenge.isWaiting()) controls.stop();
      girls.walk(elapsed, controls.getTarget());
      girls.follow(elapsed);
    } else if (mode !== 'paint') {
      girls.standAt(elapsed, posingSpot);
    }
  }

  function update(elapsed: number, time: number) {
    const isPlaying = mode === 'play';
    moveGirls(elapsed);
    girls.update(elapsed, time, isPlaying && bouquet.getKinds().length > 0);
    flowerbed.group.visible = isPlaying;
    if (isPlaying) {
      flowerbed.grow(elapsed, time);
      if (!challenge.isWaiting()) collectFlowers();
      flowerbed.tend();
    }
    bouquet.update(elapsed);
    confetti.update(elapsed);
    butterflies.group.visible = mode !== 'dress';
    butterflies.update(elapsed, time, getPosition());
    cats.update(elapsed, time, girls.getPositions());
    friends.update(elapsed, time, [...girls.getPositions(), ...cats.getPositions()]);
    challenge.update(elapsed);
    stage.film(elapsed, mode, isPlaying || mode === 'paint' ? getPosition() : posingSpot, score.getPicked());
    drift(elapsed, stage.focus);
    updateWorld(elapsed, time, stage.focus, stage.camera.position);
    if (mode !== 'paint') stage.render();
  }

  function bindButtons() {
    for (const button of document.querySelectorAll<HTMLElement>('[data-go]')) {
      onClick(button, () => {
        playNote(3);
        setMode(button.dataset.go as Mode);
        if (mode === 'paint') painter.open(isEasy());
        if (mode === 'dress') wardrobe.select(girls.getLeader());
      });
    }
    onClick(find('#done'), () => play(girls.getLeader()));
    onClick(find('#back'), () => {
      if (!painter.goBack()) setMode('play');
    });
    onClick(find('#dare'), () => {
      setMode('play');
      savedBouquet = bouquet.getKinds();
      challenge.open(isEasy());
    });
    onClick(find('#leave'), challenge.close);
    girls.all.forEach((girl, index) => {
      if (!names[index]) return;
      const button = createButton(() => play(girl));
      button.textContent = names[index];
      find('#girls').append(button);
    });
  }

  stage.scene.add(world, clouds, girls.group, flowerbed.group, butterflies.group, cats.group, friends.group, confetti.mesh);
  flowerbed.replant();
  bindButtons();

  return {
    start() {
      let last = performance.now();
      stage.renderer.setAnimationLoop((now) => {
        const seconds = (now - last) / 1000;
        last = now;
        stage.keepSmooth(seconds);
        update(Math.min(seconds, 0.05), now / 1000);
      });
    },
  };
}
