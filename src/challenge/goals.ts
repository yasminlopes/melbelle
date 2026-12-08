import { RED_ROSE } from '../world/flower-kinds.ts';

export interface Goal {
  kind: number | null;
  total: number;
  count: number;
}

interface Level {
  goals: Goal[];
  seconds: number;
}

const toGoal = (kind: number | null, total: number): Goal => ({ kind, total, count: 0 });

function pickKinds(available: number, amount: number) {
  const kinds = Array.from({ length: available }, (_, index) => index);
  return Array.from({ length: amount }, () => kinds.splice(Math.floor(Math.random() * kinds.length), 1)[0]);
}

export function createLevel(level: number, isEasy: boolean, available: number): Level {
  const round = Math.floor((level - 1) / 3);
  const step = (level - 1) % 3;
  if (!isEasy && step === 1) return { seconds: 0, goals: pickKinds(available, 2).map((kind) => toGoal(kind, Math.min(3 + round, 6))) };
  if (!isEasy && step === 2) return { seconds: 30 + round * 3, goals: [toGoal(null, Math.min(12 + round * 2, 24))] };
  const kind = level === 1 ? RED_ROSE : pickKinds(available, 1)[0];
  return { seconds: 0, goals: [toGoal(kind, isEasy ? 3 : Math.min(5 + round, 10))] };
}
