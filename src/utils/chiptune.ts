import type { SoundKind } from "@/store/useGameStore";

/**
 * Sound for Dev Town, synthesised with the Web Audio API: square-wave blips and a short
 * original looping tune. Nothing plays until the visitor turns audio on.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let loopTimer: ReturnType<typeof setInterval> | null = null;

function audio(): { ctx: AudioContext; out: GainNode } {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return { ctx, out: master! };
}

function tone(
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType,
  vol: number,
) {
  const { ctx, out } = audio();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain).connect(out);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

const BLIPS: Record<SoundKind, [number, number][] | null> = {
  step: null,
  bump: [[110, 0.07]],
  talk: [[880, 0.04]],
  open: [
    [523, 0.06],
    [784, 0.09],
  ],
  close: [
    [784, 0.05],
    [523, 0.08],
  ],
};

export function blip(kind: SoundKind) {
  const notes = BLIPS[kind];
  if (!notes) return;
  const { ctx } = audio();
  let t = ctx.currentTime;
  for (const [f, d] of notes) {
    tone(f, t, d, "square", 0.05);
    t += d * 0.8;
  }
}

// An original 8-bar tune in C major pentatonic, eighth notes at 132 bpm. 0 = rest.
const MELODY = [
  523, 0, 659, 784, 659, 0, 587, 523, 440, 0, 523, 587, 659, 0, 0, 0, 587, 0,
  659, 784, 880, 784, 659, 0, 587, 659, 587, 523, 440, 0, 0, 0, 523, 0, 659,
  784, 1047, 0, 880, 784, 659, 0, 784, 880, 784, 0, 659, 0, 587, 659, 587, 523,
  440, 0, 392, 440, 523, 0, 0, 0, 0, 0, 0, 0,
];
const BASS = [131, 131, 220, 220, 175, 175, 196, 196];
const EIGHTH = 60 / 132 / 2;

function scheduleLoop(at: number) {
  MELODY.forEach(
    (f, i) => f && tone(f, at + i * EIGHTH, EIGHTH * 0.9, "square", 0.025),
  );
  BASS.forEach((f, bar) => {
    for (let beat = 0; beat < 4; beat++)
      tone(
        f,
        at + (bar * 8 + beat * 2) * EIGHTH,
        EIGHTH * 1.6,
        "triangle",
        0.06,
      );
  });
}

export function startMusic() {
  if (loopTimer) return;
  const { ctx } = audio();
  const length = MELODY.length * EIGHTH;
  let next = ctx.currentTime + 0.1;
  scheduleLoop(next);
  next += length;
  loopTimer = setInterval(() => {
    if (!ctx) return;
    if (next - ctx.currentTime < 1) {
      scheduleLoop(next);
      next += length;
    }
  }, 250);
}

export function stopMusic() {
  if (loopTimer) clearInterval(loopTimer);
  loopTimer = null;
  if (ctx) {
    void ctx.close();
    ctx = null;
    master = null;
  }
}
