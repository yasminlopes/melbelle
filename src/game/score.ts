import { find } from '../core/dom.ts';
import { load, save } from '../core/storage.ts';

const PARTY_EVERY = 10;

export function createScore() {
  const counter = find('#counter');
  const [score, best] = counter.querySelectorAll('b');
  const previousRecord = load('record', 0);
  let picked = 0;
  let record = previousRecord;

  function render() {
    score.textContent = String(picked);
    best.textContent = String(record);
    counter.classList.toggle('record', previousRecord > 0 && record > previousRecord);
  }
  render();

  return {
    getPicked: () => picked,
    add() {
      picked++;
      if (picked > record) {
        record = picked;
        save('record', record);
      }
      render();
      const hasJustBeatenRecord = previousRecord > 0 && picked === previousRecord + 1;
      return hasJustBeatenRecord || picked % PARTY_EVERY === 0;
    },
  };
}
