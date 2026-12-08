export interface View {
  x: number;
  y: number;
  scale: number;
}

interface Size {
  width: number;
  height: number;
}

interface Padding {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const MAX_SCALE = 60;
const GLIDE = 0.22;

export function createView(canvas: HTMLCanvasElement, getPadding: () => Padding) {
  let size: Size = { width: 1, height: 1 };
  let view: View = { x: 0, y: 0, scale: 1 };
  let goal: View | null = null;

  function getFit(): View {
    const { left, right, top, bottom } = getPadding();
    const width = canvas.clientWidth - left - right;
    const height = canvas.clientHeight - top - bottom;
    const scale = Math.min(width / size.width, height / size.height);
    return { scale, x: left + (width - size.width * scale) / 2, y: top + (height - size.height * scale) / 2 };
  }

  function moveTo({ x, y, scale }: View) {
    const [middleX, middleY] = [canvas.clientWidth / 2, canvas.clientHeight / 2];
    view = {
      scale,
      x: Math.min(Math.max(x, middleX - size.width * scale), middleX),
      y: Math.min(Math.max(y, middleY - size.height * scale), middleY),
    };
  }

  return {
    get: () => view,
    reset(next: Size) {
      size = next;
      goal = null;
      view = getFit();
    },
    fit() {
      goal = getFit();
    },
    focusOn(index: number, scale: number) {
      const [column, row] = [index % size.width, Math.floor(index / size.width)];
      goal = { scale, x: canvas.clientWidth / 2 - (column + 0.5) * scale, y: canvas.clientHeight * 0.44 - (row + 0.5) * scale };
    },
    stop() {
      goal = null;
    },
    pan(dx: number, dy: number) {
      moveTo({ ...view, x: view.x + dx, y: view.y + dy });
    },
    zoom(x: number, y: number, factor: number) {
      const scale = Math.min(Math.max(view.scale * factor, getFit().scale * 0.8), MAX_SCALE);
      const ratio = scale / view.scale;
      moveTo({ scale, x: x - (x - view.x) * ratio, y: y - (y - view.y) * ratio });
    },
    glide() {
      if (!goal) return false;
      const isClose = Math.abs(goal.scale - view.scale) < 0.05 && Math.hypot(goal.x - view.x, goal.y - view.y) < 0.6;
      if (isClose) {
        [view, goal] = [goal, null];
        return false;
      }
      view = {
        x: view.x + (goal.x - view.x) * GLIDE,
        y: view.y + (goal.y - view.y) * GLIDE,
        scale: view.scale + (goal.scale - view.scale) * GLIDE,
      };
      return true;
    },
  };
}
