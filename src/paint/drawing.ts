import type { Artwork, ArtworkName } from '../artworks/artwork.ts';
import type { DrawArtwork } from '../artworks/catalog.ts';
import { load, save } from '../core/storage.ts';

interface Progress {
  scheme: number;
  filled: string;
}

export interface Drawing {
  name: ArtworkName;
  scheme: number;
  artwork: Artwork;
  filled: boolean[];
  left: number[];
}

const CRUMB = 14;

const getKey = (name: ArtworkName) => `painting-${name}`;

export function loadDrawing(name: ArtworkName, draw: DrawArtwork): Drawing {
  const saved = load<Progress | null>(getKey(name), null);
  const scheme = saved?.scheme ?? 0;
  const artwork = draw(name, scheme);
  const isValid = saved?.filled.length === artwork.cells.length;
  const filled = artwork.cells.map((_, index) => isValid && saved.filled[index] === '1');
  const left = artwork.palette.map((_, color) => artwork.cells.filter((cell, index) => cell === color + 1 && !filled[index]).length);
  return { name, scheme, artwork, filled, left };
}

export function saveDrawing({ name, scheme, filled }: Drawing) {
  save(getKey(name), { scheme, filled: filled.map(Number).join('') } satisfies Progress);
}

export function saveNextScheme({ name, scheme }: Drawing) {
  save(getKey(name), { scheme: scheme + 1, filled: '' } satisfies Progress);
}

function getArea({ artwork: { width, cells }, filled }: Drawing, start: number) {
  const area = new Set([start]);
  for (const index of area) {
    const [x, y] = [index % width, Math.floor(index / width)];
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const next = (y + dy) * width + x + dx;
        const isInside = x + dx >= 0 && x + dx < width;
        if (isInside && cells[next] === cells[start] && !filled[next]) area.add(next);
      }
    }
  }
  return area;
}

export function getEasyFills(drawing: Drawing, start: number) {
  const {
    artwork: { cells },
    filled,
    left,
  } = drawing;
  const color = cells[start];
  const area = getArea(drawing, start);
  cells.forEach((cell, index) => {
    if (cell !== color || filled[index] || area.has(index)) return;
    const other = getArea(drawing, index);
    if (other.size < CRUMB) for (const crumb of other) area.add(crumb);
  });
  const rareColors = left.flatMap((amount, index) => (index + 1 !== color && amount && amount < CRUMB ? [index + 1] : []));
  const rareFills = rareColors.map((rare) => cells.flatMap((cell, index) => (cell === rare && !filled[index] ? [index] : [])));
  return [...rareFills, [...area]];
}
