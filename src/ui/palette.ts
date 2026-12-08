import { toHex } from '../core/color.ts';
import { createButton, find } from '../core/dom.ts';

const COLORS = {
  Rosa: 0xf57fb5,
  Vermelho: 0xe5383b,
  Laranja: 0xff9233,
  Amarelo: 0xffd230,
  Verde: 0x57b84f,
  Turquesa: 0x3ccbc4,
  Azul: 0x3f87e8,
  Roxo: 0x9a63dd,
  Branco: 0xffffff,
  Marrom: 0x8d5a3b,
};

export function createPalette(onPick: (color: number) => void) {
  let selected = COLORS.Rosa;
  const buttons = Object.entries(COLORS).map(([name, color]) => {
    const button = createButton(() => {
      selected = color;
      for (const other of buttons) other.ariaPressed = String(other === button);
      onPick(color);
    });
    button.ariaLabel = name;
    button.ariaPressed = String(color === selected);
    button.style.setProperty('--color', toHex(color));
    return button;
  });
  find('#palette').append(...buttons);
  return { getColor: () => selected };
}
