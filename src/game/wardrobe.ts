import type { Clothes } from '../characters/doll.ts';
import { mix } from '../core/color.ts';
import type { Girl, Girls } from './girls.ts';

const WHITE = 0xffffff;

export function createWardrobe(girls: Girls) {
  let selected: { girl: Girl; fabric?: string } = { girl: girls.getLeader() };

  function getWholeDress(girl: Girl, color: number): Clothes {
    if (girl === girls.toddler) return { dress: color, tulle: mix(color, WHITE, 0.35) };
    return { veil: color, bodice: color, satin: mix(color, WHITE, 0.75) };
  }

  return {
    select(girl: Girl, fabric?: string) {
      selected = { girl, fabric };
    },
    dye(color: number) {
      const { girl, fabric } = selected;
      girls.dress(girl, fabric ? { [fabric]: color } : getWholeDress(girl, color));
    },
  };
}
