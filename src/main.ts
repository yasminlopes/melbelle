import '@fontsource/press-start-2p/latin-400.css';
import { wakeSound } from './core/sound.ts';
import { createGame } from './game/game.ts';
import { drawIcons } from './ui/icons.ts';

const names: string[] = (import.meta.env.VITE_GIRLS ?? '').split(',');

for (const name of ['pointerdown', 'pointerup', 'keydown']) addEventListener(name, wakeSound, { capture: true });
drawIcons();
createGame(names).start();
