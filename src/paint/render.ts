import type { Artwork } from '../artworks/artwork.ts';
import { getBrightness, toHex } from '../core/color.ts';
import type { Drawing } from './drawing.ts';
import type { View } from './view.ts';

export const NUMBER_SCALE = 13;

function getGray(color: number) {
  const gray = Math.round(168 + (getBrightness(color) / 255) * 82);
  return `rgb(${gray}, ${gray}, ${gray})`;
}

function fitCanvas(canvas: HTMLCanvasElement, ratio: number) {
  const [width, height] = [Math.round(canvas.clientWidth * ratio), Math.round(canvas.clientHeight * ratio)];
  if (canvas.width === width && canvas.height === height) return;
  canvas.width = width;
  canvas.height = height;
}

export function renderDrawing(
  canvas: HTMLCanvasElement,
  { artwork, filled }: Drawing,
  { x: left, y: top, scale }: View,
  selected: number | null,
) {
  const context = canvas.getContext('2d')!;
  const ratio = Math.min(devicePixelRatio, 2);
  const { clientWidth: width, clientHeight: height } = canvas;
  const hasNumbers = selected !== null && scale >= NUMBER_SCALE;
  fitCanvas(canvas, ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = `700 ${scale * 0.46}px system-ui, sans-serif`;
  artwork.cells.forEach((color, index) => {
    if (!color) return;
    const x = left + (index % artwork.width) * scale;
    const y = top + Math.floor(index / artwork.width) * scale;
    if (x > width || y > height || x < -scale || y < -scale) return;
    const isSelected = color === selected;
    const gap = filled[index] ? -0.3 : Math.min(scale * 0.04, 1);
    const blank = isSelected ? '#b9a9c9' : getGray(artwork.palette[color - 1]);
    context.fillStyle = filled[index] ? toHex(artwork.palette[color - 1]) : blank;
    context.fillRect(x + gap, y + gap, scale - gap * 2, scale - gap * 2);
    if (filled[index] || !hasNumbers) return;
    context.fillStyle = isSelected ? '#2c1822' : '#7d6f77';
    context.fillText(String(color), x + scale / 2, y + scale / 2 + 0.5);
  });
}

export function createThumbnail({ width, height, cells, palette }: Artwork, filled: boolean[]) {
  const thumbnail = document.createElement('canvas');
  const context = thumbnail.getContext('2d')!;
  thumbnail.width = width;
  thumbnail.height = height;
  cells.forEach((color, index) => {
    if (!color) return;
    context.fillStyle = filled[index] ? toHex(palette[color - 1]) : getGray(palette[color - 1]);
    context.fillRect(index % width, Math.floor(index / width), 1, 1);
  });
  return thumbnail;
}
