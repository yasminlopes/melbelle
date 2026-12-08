export const find = <Item extends HTMLElement>(selector: string) => document.querySelector<Item>(selector)!;

export function createButton(onClick: () => void) {
  const button = document.createElement('button');
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

export function onClick(target: HTMLElement, action: () => void) {
  target.addEventListener('click', () => {
    target.blur();
    action();
  });
}
