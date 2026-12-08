import type { Doll } from '../characters/doll.ts';
import type { Artwork, ArtworkName } from './artwork.ts';
import { drawBear } from './bear.ts';
import { drawButterfly } from './butterfly.ts';
import { drawCat } from './cat.ts';
import { drawDoll } from './doll.ts';
import { drawPanda } from './panda.ts';
import { BALLERINA_OUTFITS, createPortrait, TODDLER_OUTFITS } from './portraits.ts';
import { pick } from './shapes.ts';
import { drawSkates } from './skates.ts';
import { drawUnicorn } from './unicorn.ts';

export type DrawArtwork = (name: ArtworkName, scheme: number) => Artwork;

export function createCatalog(toddler: Doll, ballerina: Doll): DrawArtwork {
  const drawToddler = createPortrait(toddler);
  const drawBallerina = createPortrait(ballerina);
  const artworks: Record<ArtworkName, (scheme: number) => Artwork> = {
    unicorn: drawUnicorn,
    panda: drawPanda,
    bear: drawBear,
    doll: drawDoll,
    skates: drawSkates,
    cat: drawCat,
    butterfly: drawButterfly,
    toddler: (scheme) => drawToddler(pick(TODDLER_OUTFITS, scheme)),
    ballerina: (scheme) => drawBallerina(pick(BALLERINA_OUTFITS, scheme)),
  };
  return (name, scheme) => artworks[name](scheme);
}
