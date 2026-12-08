const INK = '#4a2c3a';
const COLORS: Record<string, string> = {
  k: INK,
  b: '#8d5a3b',
  s: '#e3ab84',
  p: '#f57fb5',
  r: '#f9b4b4',
  y: '#ffd230',
  v: '#9a63dd',
  o: '#ff9233',
  w: '#ffffff',
};

const toPath = (cells: { x: number; y: number }[]) => cells.map(({ x, y }) => `M${x} ${y}h1v1h-1z`).join('');

function drawPixels(rows: string[]) {
  const cells = rows.flatMap((row, y) => [...row].map((letter, x) => ({ letter, x, y })));
  return Object.entries(COLORS)
    .map(([letter, color]) => [color, toPath(cells.filter((cell) => cell.letter === letter))])
    .filter(([, path]) => path)
    .map(([color, path]) => `<path d="${path}" fill="${color}" />`)
    .join('');
}

const ICONS: Record<string, string[]> = {
  choose: [
    '........kk....',
    '.......kkkk...',
    '......yyyyyy..',
    '.bbb..kssssk..',
    'bbbbb.sksskss.',
    'bsssb..ssss...',
    'bsksb..pppp...',
    '.sss..pppppp..',
    '.rrr..pppppp..',
    'rrrrr.pppppp..',
    'rrrrr.wwwwww..',
    '.s.s...s..s...',
  ],
  dress: [
    '...v....v...',
    '...vv..vv...',
    '...vvvvvv...',
    '....vvvv....',
    '....vvvv....',
    '....yyyy....',
    '...vvvvvv...',
    '..vvvvvvvv..',
    '..vvvvvvvv..',
    '.vvvvvvvvvv.',
    '.yyyyyyyyyy.',
    'wwwwwwwwwwww',
  ],
  paint: [
    '.........yy.',
    '........yyyy',
    '.......yyyy.',
    '......yyyy..',
    '.....yyyy...',
    '....kkyy....',
    '...pkkk.....',
    '..pppk......',
    '.pppp.......',
    '.ppp........',
    'ppp.........',
    '............',
  ],
  back: [
    '............',
    '.....k......',
    '....kk......',
    '...kkk......',
    '..kkkkkkkkkk',
    '.kkkkkkkkkkk',
    '.kkkkkkkkkkk',
    '..kkkkkkkkkk',
    '...kkk......',
    '....kk......',
    '.....k......',
    '............',
  ],
  find: [
    '...kkkk.....',
    '..kwwwwk....',
    '.kwwwwwwk...',
    'kwwwwwwwwk..',
    'kwwwwwwwwk..',
    'kwwwwwwwwk..',
    'kwwwwwwwwk..',
    '.kwwwwwwk...',
    '..kwwwwkkk..',
    '...kkkk.kkk.',
    '.........kkk',
    '..........k.',
  ],
  fit: [
    'kkkk....kkkk',
    'kkkk....kkkk',
    'kk........kk',
    'kk........kk',
    '............',
    '............',
    '............',
    '............',
    'kk........kk',
    'kk........kk',
    'kkkk....kkkk',
    'kkkk....kkkk',
  ],
  star: [
    '.....yy.....',
    '.....yy.....',
    '....yyyy....',
    'yyyyyyyyyyyy',
    '.yyyyyyyyyy.',
    '..yyyyyyyy..',
    '..yyyyyyyy..',
    '.yyyyyyyyyy.',
    '.yyyy..yyyy.',
    '.yy......yy.',
  ],
  heart: ['.pp...pp.', 'pppp.pppp', 'pwppppppp', 'ppppppppp', '.ppppppp.', '..ppppp..', '...ppp...', '....p....'],
  flower: [
    '....pppp....',
    '...pppppp...',
    '.pppppppppp.',
    'pppppyyppppp',
    'ppppyyyypppp',
    'ppppyyyypppp',
    'pppppyyppppp',
    '.pppppppppp.',
    '...pppppp...',
    '....pppp....',
  ],
  crown: [
    'p....pp....p',
    'y....yy....y',
    'yy..yyyy..yy',
    'yyyyyyyyyyyy',
    'yyyyyyyyyyyy',
    'yyyyyyyyyyyy',
    'yypyyvvyypyy',
    'yyyyyyyyyyyy',
    'oooooooooooo',
  ],
  done: [
    '............',
    '..........ww',
    '.........www',
    '........www.',
    'ww.....www..',
    'www...www...',
    '.www.www....',
    '..wwwww.....',
    '...www......',
    '....w.......',
    '............',
    '............',
  ],
};

export function drawIcons() {
  for (const icon of document.querySelectorAll<SVGSVGElement>('[data-icon]')) {
    const rows = ICONS[icon.dataset.icon!];
    icon.setAttribute('viewBox', `0 0 ${rows[0].length} ${rows.length}`);
    icon.innerHTML = drawPixels(rows);
  }
}
