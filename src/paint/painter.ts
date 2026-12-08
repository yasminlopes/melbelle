import { ARTWORKS, type ArtworkName } from '../artworks/artwork.ts';
import type { DrawArtwork } from '../artworks/catalog.ts';
import { createButton, find, onClick } from '../core/dom.ts';
import { playNote, playParty } from '../core/sound.ts';
import { getEasyFills, loadDrawing, saveDrawing, saveNextScheme } from './drawing.ts';
import { createNumbers } from './numbers.ts';
import { createThumbnail, NUMBER_SCALE, renderDrawing } from './render.ts';
import { createView } from './view.ts';

interface Point {
  x: number;
  y: number;
}

const PAINT_SCALE = 27;
const TAP_DISTANCE = 9;
const FINGER = 34;
const FINISH_DELAY = 1700;

const toPoint = ({ clientX, clientY }: PointerEvent): Point => ({ x: clientX, y: clientY });

export function createPainter(draw: DrawArtwork, onFinish: (name: ArtworkName, scheme: number) => void) {
  const screen = find('#paint');
  const canvas = find<HTMLCanvasElement>('#paint > canvas');
  const numbers = createNumbers(select);
  const view = createView(canvas, getPadding);
  const pointers = new Map<number, Point>();

  let drawing = loadDrawing('cat', draw);
  let selected = 1;
  let isEasy = false;
  let isFinished = false;
  let gesture: 'paint' | 'pan' | 'pinch' | null = null;
  let travel = 0;
  let strokes = 0;
  let frame = 0;

  function getPadding() {
    const isLandscapePhone = canvas.clientHeight <= 480 && canvas.clientWidth > canvas.clientHeight;
    return isLandscapePhone
      ? { left: 76, right: numbers.element.offsetWidth + 12, top: 12, bottom: 12 }
      : { left: 12, right: 12, top: 84, bottom: numbers.element.offsetHeight + 60 };
  }

  function refresh() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const isGliding = view.glide();
      renderDrawing(canvas, drawing, view.get(), isEasy ? null : selected);
      if (isGliding) refresh();
    });
  }

  function select(color: number) {
    selected = color;
    numbers.update(drawing, selected);
    refresh();
  }

  function finish() {
    const { name, scheme } = drawing;
    isFinished = true;
    view.fit();
    playParty();
    saveNextScheme(drawing);
    setTimeout(() => {
      isFinished = false;
      onFinish(name, scheme);
    }, FINISH_DELAY);
  }

  function completeColor() {
    const next = drawing.left.findIndex(Boolean);
    playNote(5);
    playNote(7, 0.1);
    gesture = null;
    if (next < 0) finish();
    else selected = next + 1;
    numbers.update(drawing, selected);
  }

  function fill(indexes: number[]) {
    const color = drawing.artwork.cells[indexes[0]];
    for (const index of indexes) drawing.filled[index] = true;
    drawing.left[color - 1] -= indexes.length;
    strokes++;
    if (strokes % 5 === 0 || isEasy) playNote(color - 1);
    if (!drawing.left[color - 1]) completeColor();
    refresh();
  }

  function getCell({ x, y }: Point) {
    const { width, height } = drawing.artwork;
    const { x: left, y: top, scale } = view.get();
    const [column, row] = [Math.floor((x - left) / scale), Math.floor((y - top) / scale)];
    const isInside = column >= 0 && row >= 0 && column < width && row < height;
    return isInside ? row * width + column : -1;
  }

  const isBlank = (index: number) => drawing.artwork.cells[index] > 0 && !drawing.filled[index];
  const canPaint = (index: number) => isBlank(index) && drawing.artwork.cells[index] === selected;

  function findNearestBlank({ x, y }: Point) {
    const { width, cells } = drawing.artwork;
    const { x: left, y: top, scale } = view.get();
    let nearest = -1;
    let reach = FINGER;
    cells.forEach((_, index) => {
      if (!isBlank(index)) return;
      const [column, row] = [(index % width) + 0.5, Math.floor(index / width) + 0.5];
      const distance = Math.hypot(left + column * scale - x, top + row * scale - y);
      if (distance < reach) [nearest, reach] = [index, distance];
    });
    return nearest;
  }

  function tap(point: Point) {
    const index = isEasy ? findNearestBlank(point) : getCell(point);
    if (index < 0) return;
    if (isEasy) {
      for (const indexes of getEasyFills(drawing, index)) fill(indexes);
    } else if (view.get().scale < NUMBER_SCALE) {
      view.focusOn(index, PAINT_SCALE);
      refresh();
    } else if (isBlank(index)) {
      select(drawing.artwork.cells[index]);
    }
  }

  function paintLine(from: Point, to: Point) {
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    const steps = Math.ceil(Math.hypot(dx, dy) / (view.get().scale / 3)) || 1;
    for (let step = 1; step <= steps && gesture; step++) {
      const index = getCell({ x: from.x + (dx * step) / steps, y: from.y + (dy * step) / steps });
      if (canPaint(index)) fill([index]);
    }
  }

  function pinch(from: Point, to: Point, other: Point) {
    const before = Math.hypot(from.x - other.x, from.y - other.y);
    const after = Math.hypot(to.x - other.x, to.y - other.y);
    view.pan((to.x - from.x) / 2, (to.y - from.y) / 2);
    view.zoom((to.x + other.x) / 2, (to.y + other.y) / 2, before ? after / before : 1);
  }

  function press(event: PointerEvent) {
    if (isFinished) return;
    const point = toPoint(event);
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, point);
    view.stop();
    if (pointers.size > 1) {
      gesture = 'pinch';
      return;
    }
    const index = getCell(point);
    const isPainting = !isEasy && view.get().scale >= NUMBER_SCALE && canPaint(index);
    travel = 0;
    gesture = isPainting ? 'paint' : 'pan';
    if (isPainting) fill([index]);
  }

  function drag(event: PointerEvent) {
    const last = pointers.get(event.pointerId);
    if (!last || isFinished) return;
    const point = toPoint(event);
    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
    travel += Math.hypot(point.x - last.x, point.y - last.y);
    if (gesture === 'paint') paintLine(last, point);
    else if (gesture === 'pinch' && other) pinch(last, point, other);
    else if (gesture === 'pan' && travel > TAP_DISTANCE) view.pan(point.x - last.x, point.y - last.y);
    pointers.set(event.pointerId, point);
    refresh();
  }

  function release(event: PointerEvent) {
    if (!pointers.delete(event.pointerId)) return;
    const isTap = event.type === 'pointerup' && gesture === 'pan' && travel <= TAP_DISTANCE;
    if (isTap && !isFinished) tap(toPoint(event));
    if (pointers.size) return;
    gesture = null;
    if (!isFinished) saveDrawing(drawing);
    numbers.update(drawing, selected);
  }

  function open(name: ArtworkName) {
    drawing = loadDrawing(name, draw);
    selected = drawing.left.findIndex(Boolean) + 1;
    pointers.clear();
    screen.dataset.view = 'drawing';
    numbers.show(drawing, isEasy);
    numbers.update(drawing, selected);
    view.reset(drawing.artwork);
    refresh();
  }

  function showGallery() {
    const buttons = Object.entries(ARTWORKS).map(([key, label]) => {
      const name = key as ArtworkName;
      const { artwork, filled } = loadDrawing(name, draw);
      const button = createButton(() => open(name));
      button.ariaLabel = label;
      button.append(createThumbnail(artwork, filled));
      return button;
    });
    screen.dataset.view = 'gallery';
    find('#gallery').replaceChildren(...buttons);
  }

  function showAll() {
    view.fit();
    refresh();
  }

  canvas.addEventListener('pointerdown', press);
  canvas.addEventListener('pointermove', drag);
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      view.stop();
      view.zoom(event.clientX, event.clientY, Math.exp(-event.deltaY * 0.004));
      refresh();
    },
    { passive: false },
  );
  addEventListener('resize', showAll);
  onClick(find('#fit'), showAll);
  onClick(find('#find'), () => {
    const index = drawing.artwork.cells.findIndex((_, at) => (isEasy ? isBlank(at) : canPaint(at)));
    if (index < 0) return;
    view.focusOn(index, PAINT_SCALE);
    refresh();
  });

  return {
    open(easy: boolean) {
      isEasy = easy;
      showGallery();
    },
    goBack() {
      if (isFinished) return true;
      if (screen.dataset.view === 'gallery') return false;
      showGallery();
      return true;
    },
  };
}
