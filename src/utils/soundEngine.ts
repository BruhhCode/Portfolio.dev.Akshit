/**
 * Dev Town's sound: every effect and the town tune are synthesised live with the Web Audio API.
 * No audio files. Nothing is created until the visitor's first key press or tap (browsers block
 * audio before that), and muting stops every sound at once.
 */

const NOTE_INDEX: Record<string, number> = {
  C: 0,
  "C#": 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  F: 5,
  "F#": 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11,
};

/** "A4" -> 440. Equal temperament. */
export function noteFreq(name: string): number {
  const m = /^([A-G][#b]?)(\d)$/.exec(name);
  if (!m) throw new Error(`Bad note: ${name}`);
  const midi = 12 * (Number(m[2]) + 1) + NOTE_INDEX[m[1]];
  return 440 * 2 ** ((midi - 69) / 12);
}

// ---------------------------------------------------------------------------------------------
// The town tune: an original 16-bar loop in F major, eighth-note grid, 104 bpm.
// Each note is [pitch or "-" for a rest, length in eighths]. Every voice adds up to 128 eighths.
// ---------------------------------------------------------------------------------------------

type Note = [string, number];
type Voice = {
  name: string;
  wave: OscillatorType;
  gain: number;
  notes: Note[];
};

// One chord per bar: F Dm Bb C | F Am Bb C | Dm Bb F C | Bb C F C
const CHORDS: [root: string, fifth: string, third: string, top: string][] = [
  ["F2", "C3", "A3", "C4"],
  ["D2", "A2", "F3", "A3"],
  ["Bb1", "F2", "D3", "F3"],
  ["C2", "G2", "E3", "G3"],
  ["F2", "C3", "A3", "C4"],
  ["A1", "E2", "C3", "E3"],
  ["Bb1", "F2", "D3", "F3"],
  ["C2", "G2", "E3", "G3"],
  ["D2", "A2", "F3", "A3"],
  ["Bb1", "F2", "D3", "F3"],
  ["F2", "C3", "A3", "C4"],
  ["C2", "G2", "E3", "G3"],
  ["Bb1", "F2", "D3", "F3"],
  ["C2", "G2", "E3", "G3"],
  ["F2", "C3", "A3", "C4"],
  ["C2", "G2", "E3", "G3"],
];

// One bar per line.
// prettier-ignore
const LEAD: Note[] = [
  ["A4", 2], ["C5", 2], ["F5", 3], ["E5", 1],
  ["D5", 4], ["C5", 2], ["A4", 2],
  ["Bb4", 2], ["D5", 2], ["F5", 2], ["D5", 2],
  ["C5", 6], ["-", 2],
  ["A4", 2], ["C5", 2], ["F5", 2], ["G5", 2],
  ["A5", 3], ["G5", 1], ["E5", 4],
  ["F5", 2], ["D5", 2], ["Bb4", 2], ["D5", 2],
  ["C5", 4], ["E5", 2], ["G5", 2],
  ["F5", 3], ["E5", 1], ["D5", 4],
  ["D5", 2], ["F5", 2], ["Bb5", 2], ["A5", 2],
  ["A5", 3], ["G5", 1], ["F5", 4],
  ["E5", 2], ["G5", 2], ["C5", 4],
  ["D5", 2], ["Bb4", 2], ["D5", 2], ["F5", 2],
  ["E5", 3], ["D5", 1], ["C5", 2], ["E5", 2],
  ["F5", 6], ["-", 2],
  ["G4", 2], ["A4", 2], ["C5", 4],
];

export const MUSIC: { bpm: number; voices: Voice[] } = {
  bpm: 104,
  voices: [
    { name: "lead", wave: "triangle", gain: 0.055, notes: LEAD },
    {
      // Second melody channel: soft chord tones, a half note each.
      name: "harmony",
      wave: "sine",
      gain: 0.03,
      notes: CHORDS.flatMap(([, , third, top]): Note[] => [
        [third, 4],
        [top, 4],
      ]),
    },
    {
      // Root on beats 1 and 3, fifth on 2 and 4.
      name: "bass",
      wave: "triangle",
      gain: 0.05,
      notes: CHORDS.flatMap(([root, fifth]): Note[] => [
        [root, 2],
        [fifth, 2],
        [root, 2],
        [fifth, 2],
      ]),
    },
  ],
};

type ScheduledNote = { step: number; freq: number; len: number; voice: Voice };

const LOOP_STEPS = 16 * 8;
const SCHEDULE: ScheduledNote[][] = (() => {
  const byStep: ScheduledNote[][] = Array.from(
    { length: LOOP_STEPS },
    () => [],
  );
  for (const voice of MUSIC.voices) {
    let step = 0;
    for (const [pitch, len] of voice.notes) {
      if (pitch !== "-")
        byStep[step].push({ step, freq: noteFreq(pitch), len, voice });
      step += len;
    }
  }
  return byStep;
})();

const EIGHTH = 60 / MUSIC.bpm / 2;
const LOOKAHEAD_S = 0.35;
const TICK_MS = 60;
const SILENT = 0.0001;
const MASTER_LEVEL = 0.8;
const MUSIC_LEVEL = 1;

type Live = OscillatorNode | AudioBufferSourceNode;

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private music: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private live = new Set<Live>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextStep = 0;
  private nextTime = 0;
  private muted = false;
  private ducked = false;

  constructor(private readonly createContext: () => AudioContext) {}

  /** Call from a user gesture (key press, click, tap). Safe to call many times. */
  unlock() {
    if (!this.ctx) {
      const ctx = this.createContext();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = MASTER_LEVEL;
      this.master.connect(ctx.destination);
      this.music = ctx.createGain();
      this.music.gain.value = this.ducked ? MUSIC_LEVEL / 2 : MUSIC_LEVEL;
      this.music.connect(this.master);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    if (!this.muted) this.startMusic();
  }

  get isUnlocked() {
    return this.ctx !== null;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
      for (const node of this.live) {
        try {
          node.stop();
        } catch {
          // Already stopped.
        }
      }
      this.live.clear();
    } else if (this.ctx) {
      this.unlock();
    }
  }

  /** Halve the music while a dialogue or window is open; restore it after. */
  setDucked(ducked: boolean) {
    this.ducked = ducked;
    if (!this.ctx || !this.music) return;
    const level = ducked ? MUSIC_LEVEL / 2 : MUSIC_LEVEL;
    this.music.gain.cancelScheduledValues(this.ctx.currentTime);
    this.music.gain.setTargetAtTime(level, this.ctx.currentTime, 0.12);
  }

  // --- Sound effects -------------------------------------------------------------------------

  /** Snappy square blip for dialogue text: 880 Hz rising to 1100 Hz over 35 ms. */
  playDialogueBlip() {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = this.tone("square", 880, t, 0.035, 0.045);
    osc.frequency.exponentialRampToValueAtTime(1100, t + 0.035);
  }

  /** Soft footstep: 40 ms of low-passed noise. */
  playStep() {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 700;
    const gain = ctx.createGain();
    envelope(gain.gain, t, 0.09, 0.004, 0.04);
    src.connect(filter).connect(gain).connect(this.master!);
    this.track(src, t, 0.04);
  }

  /** Low thud when walking into a wall, fence or water. */
  playBump() {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = this.tone("triangle", 110, t, 0.1, 0.22);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.1);
  }

  /** Two-note rising chime, E5 then B5: entering a building. */
  playDoorEnter() {
    this.playModalOpen();
  }

  /** Two-note rising chime, E5 then B5: a portfolio window opens. */
  playModalOpen() {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    this.tone("square", noteFreq("E5"), t, 0.09, 0.045);
    this.tone("square", noteFreq("B5"), t + 0.08, 0.16, 0.045);
  }

  /** A creature's chirp: two quick rising sine notes around `pitch` Hz. */
  playChirp(pitch: number) {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const a = this.tone("sine", pitch, t, 0.07, 0.06);
    a.frequency.exponentialRampToValueAtTime(pitch * 1.25, t + 0.07);
    const b = this.tone("sine", pitch * 1.2, t + 0.09, 0.1, 0.05);
    b.frequency.exponentialRampToValueAtTime(pitch * 1.6, t + 0.19);
  }

  /** A crystal ringing: a bell-like note with a soft fifth above, fading slowly. */
  playChime(pitch: number) {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.tone("sine", pitch, t, 1.1, 0.07);
    this.tone("sine", pitch * 1.5, t + 0.02, 0.8, 0.025);
    this.tone("triangle", pitch * 2, t, 0.25, 0.015);
  }

  /** Short UI click: HUD buttons and closing a window. */
  playMenuSelect() {
    const ctx = this.ready();
    if (!ctx) return;
    this.tone("square", 660, ctx.currentTime, 0.03, 0.04);
  }

  // --- Test hooks ----------------------------------------------------------------------------

  stopMusicForTest() {
    this.stopMusic();
  }

  musicGainForTest() {
    return this.music;
  }

  // --- Internals -----------------------------------------------------------------------------

  private ready(): AudioContext | null {
    if (this.muted || !this.ctx || !this.master) return null;
    return this.ctx;
  }

  private tone(
    wave: OscillatorType,
    freq: number,
    start: number,
    dur: number,
    peak: number,
    out: AudioNode = this.master!,
  ): OscillatorNode {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, start);
    const gain = ctx.createGain();
    envelope(gain.gain, start, peak, Math.min(0.006, dur / 4), dur);
    osc.connect(gain).connect(out);
    this.track(osc, start, dur);
    return osc;
  }

  private track(node: Live, start: number, dur: number) {
    this.live.add(node);
    node.onended = () => this.live.delete(node);
    node.start(start);
    node.stop(start + dur + 0.02);
  }

  private noiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.noise) {
      const length = Math.ceil(ctx.sampleRate * 0.05);
      this.noise = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    }
    return this.noise;
  }

  private startMusic() {
    if (this.timer || !this.ctx) return;
    this.nextStep = 0;
    this.nextTime = this.ctx.currentTime + 0.1;
    this.tick();
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  private stopMusic() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** Schedule every note that starts within the lookahead window. */
  private tick() {
    const ctx = this.ready();
    if (!ctx || !this.music) return;
    // After a stall (background tab), skip ahead instead of firing a burst of old notes.
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.05;
    while (this.nextTime < ctx.currentTime + LOOKAHEAD_S) {
      for (const n of SCHEDULE[this.nextStep]) {
        this.tone(
          n.voice.wave,
          n.freq,
          this.nextTime,
          n.len * EIGHTH * 0.92,
          n.voice.gain,
          this.music,
        );
      }
      this.nextStep = (this.nextStep + 1) % LOOP_STEPS;
      this.nextTime += EIGHTH;
    }
  }
}

/** Attack then exponential decay to near-silence: no clicks at either end. */
function envelope(
  param: AudioParam,
  start: number,
  peak: number,
  attack: number,
  dur: number,
) {
  param.setValueAtTime(SILENT, start);
  param.exponentialRampToValueAtTime(peak, start + attack);
  param.exponentialRampToValueAtTime(SILENT, start + dur);
}

const createBrowserContext = () => {
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  return new Ctor();
};

/** The one engine the app uses. Does nothing on the server or before the first gesture. */
export const soundEngine = new SoundEngine(createBrowserContext);
