const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

let context: AudioContext | null = null;

export function wakeSound() {
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
}

export function playNote(step: number, delay = 0) {
  if (!context) return;
  const start = context.currentTime + delay;
  const tone = context.createOscillator();
  const volume = context.createGain();
  tone.type = 'triangle';
  tone.frequency.value = SCALE[step % SCALE.length];
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(0.16, start + 0.015);
  volume.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
  tone.connect(volume).connect(context.destination);
  tone.start(start);
  tone.stop(start + 0.6);
}

export function playMeow() {
  if (!context) return;
  const start = context.currentTime;
  const tone = context.createOscillator();
  const volume = context.createGain();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(620, start);
  tone.frequency.linearRampToValueAtTime(980, start + 0.13);
  tone.frequency.exponentialRampToValueAtTime(520, start + 0.5);
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(0.15, start + 0.06);
  volume.gain.exponentialRampToValueAtTime(0.001, start + 0.52);
  tone.connect(volume).connect(context.destination);
  tone.start(start);
  tone.stop(start + 0.55);
}

export function playOops() {
  if (!context) return;
  const start = context.currentTime;
  const tone = context.createOscillator();
  const volume = context.createGain();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(330, start);
  tone.frequency.exponentialRampToValueAtTime(165, start + 0.3);
  volume.gain.setValueAtTime(0.18, start);
  volume.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
  tone.connect(volume).connect(context.destination);
  tone.start(start);
  tone.stop(start + 0.4);
}

export function playParty() {
  [0, 2, 4, 5, 4, 5, 7].forEach((step, index) => playNote(step, index * 0.13));
}
