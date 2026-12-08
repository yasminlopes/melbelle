import { find } from '../core/dom.ts';
import { playOops, playParty } from '../core/sound.ts';
import { load, save } from '../core/storage.ts';
import { createLevel, type Goal } from './goals.ts';

interface Flower {
  name: string;
  picture: string;
}

type State = 'off' | 'card' | 'running';

const HEARTS = 3;
const NEXT_DELAY = 2200;

export function createChallenge(flowers: Flower[], onStart: () => void, onExit: () => void) {
  const card = find('#card');
  const title = find('#card h2');
  const hint = find('#card p');
  const pictures = find('#card figure');
  const start = find<HTMLButtonElement>('#start');
  const goalList = find('#goals');
  const hearts = [...document.querySelectorAll<SVGElement>('#hearts svg')];
  const clock = find('#clock');
  const stars = find('#stars b');

  let state: State = 'off';
  let level = 1;
  let isEasy = false;
  let goals: Goal[] = [];
  let lives = HEARTS;
  let seconds = 0;
  let remaining = 0;
  let timer = 0;

  const levelKey = () => (isEasy ? 'level-easy' : 'level');

  function setState(next: State) {
    state = next;
    document.body.dataset.challenge = next;
    card.inert = next !== 'card';
  }

  const describe = () =>
    goals[0].kind === null
      ? `Pegue ${goals[0].total} flores antes do tempo acabar!`
      : `Pegue só ${goals.map(({ kind, total }) => `${total} ${flowers[kind!].name}`).join(' e ')}!`;

  const createPicture = (kind: number | null) => {
    const image = new Image();
    image.alt = '';
    image.src = flowers[kind ?? 0].picture;
    return image;
  };

  function render() {
    goalList.replaceChildren(
      ...goals.map(({ kind, total, count }) => {
        const goal = document.createElement('span');
        goal.classList.toggle('complete', count >= total);
        goal.append(createPicture(kind), `${count}/${total}`);
        return goal;
      }),
    );
    hearts.forEach((heart, index) => heart.classList.toggle('lost', index >= lives));
    find('#hearts').hidden = isEasy || seconds > 0;
    clock.hidden = !seconds;
    stars.textContent = String(level - 1);
  }

  function prepare(isRetry: boolean) {
    if (!isRetry) ({ goals, seconds } = createLevel(level, isEasy, flowers.length));
    for (const goal of goals) goal.count = 0;
    lives = HEARTS;
    remaining = seconds;
    title.textContent = describe();
    hint.textContent = isRetry ? 'Quase! Vamos de novo?' : isEasy || seconds ? '' : 'Flor errada tira um coração.';
    pictures.replaceChildren(...(goals[0].kind === null ? [0, 1, 2] : goals.map(({ kind }) => kind)).map(createPicture));
    render();
    setState('card');
  }

  function win() {
    level++;
    save(levelKey(), level);
    playParty();
    render();
    timer = setTimeout(() => prepare(false), NEXT_DELAY);
  }

  const isWon = () => goals.every(({ total, count }) => count >= total);

  function lose() {
    playOops();
    prepare(true);
  }

  start.addEventListener('click', () => {
    start.blur();
    setState('running');
    onStart();
  });
  setState('off');

  return {
    open(easy: boolean) {
      isEasy = easy;
      level = load(levelKey(), 1);
      prepare(false);
    },
    close() {
      if (state === 'off') return;
      clearTimeout(timer);
      setState('off');
      onExit();
    },
    isOpen: () => state !== 'off',
    isWaiting: () => state === 'card',
    getKind() {
      const missing = goals.filter(({ kind, total, count }) => kind !== null && count < total);
      return missing[Math.floor(Math.random() * missing.length)]?.kind ?? null;
    },
    pick(kind: number): 'right' | 'wrong' | 'won' {
      if (isWon()) return 'right';
      const goal = goals.find((other) => other.kind === kind || other.kind === null);
      if (goal) {
        goal.count = Math.min(goal.count + 1, goal.total);
        render();
        if (!isWon()) return 'right';
        win();
        return 'won';
      }
      if (isEasy) {
        playOops();
        return 'wrong';
      }
      lives--;
      render();
      if (lives) playOops();
      else lose();
      return 'wrong';
    },
    update(elapsed: number) {
      if (state !== 'running' || !seconds || isWon()) return;
      remaining -= elapsed;
      clock.style.setProperty('--left', `${Math.max(remaining / seconds, 0) * 100}%`);
      if (remaining <= 0) lose();
    },
  };
}
