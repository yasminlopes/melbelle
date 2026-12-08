import { getBrightness, toHex } from '../core/color.ts';
import { createButton, find } from '../core/dom.ts';
import type { Drawing } from './drawing.ts';

export function createNumbers(onSelect: (color: number) => void) {
  const element = find('#numbers');
  let buttons: HTMLButtonElement[] = [];

  return {
    element,
    show({ artwork: { palette } }: Drawing, isHidden: boolean) {
      element.hidden = isHidden;
      buttons = palette.map((color, index) => {
        const button = createButton(() => onSelect(index + 1));
        button.textContent = String(index + 1);
        button.style.setProperty('--color', toHex(color));
        button.style.color = getBrightness(color) > 140 ? '#4a2c3a' : '#ffffff';
        return button;
      });
      element.replaceChildren(...buttons);
    },
    update({ artwork: { cells }, left }: Drawing, selected: number) {
      buttons.forEach((button, index) => {
        const total = cells.filter((cell) => cell === index + 1).length;
        button.ariaPressed = String(index + 1 === selected);
        button.disabled = !left[index];
        button.style.setProperty('--done', `${(1 - left[index] / total) * 100}%`);
      });
    },
  };
}
