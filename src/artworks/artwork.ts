export const ARTWORKS = {
  unicorn: 'Unicórnio',
  panda: 'Panda',
  bear: 'Ursinha bailarina',
  doll: 'Boneca',
  skates: 'Patins',
  cat: 'Gatinho',
  butterfly: 'Borboleta',
  toddler: 'A pequena',
  ballerina: 'A bailarina',
};

export type ArtworkName = keyof typeof ARTWORKS;

export interface Artwork {
  width: number;
  height: number;
  cells: number[];
  palette: number[];
}

export function toArtwork(width: number, height: number, getColor: (x: number, y: number) => number | null): Artwork {
  const colors = Array.from({ length: width * height }, (_, index) => getColor(index % width, Math.floor(index / width)));
  const palette = [...new Set(colors.filter((color) => color !== null))];
  return { width, height, palette, cells: colors.map((color) => (color === null ? 0 : palette.indexOf(color) + 1)) };
}
