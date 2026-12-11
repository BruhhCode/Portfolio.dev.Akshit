import { beforeEach, describe, expect, it, vi } from "vitest";
import { MUSIC, SoundEngine, noteFreq } from "@/utils/soundEngine";

type Call = [string, number, number?];

class FakeParam {
  value = 1;
  calls: Call[] = [];
  setValueAtTime(v: number, t: number) {
    this.calls.push(["set", v, t]);
    this.value = v;
  }
  exponentialRampToValueAtTime(v: number, t: number) {
    if (v <= 0) throw new RangeError("exponential ramp to 0");
    this.calls.push(["exp", v, t]);
    this.value = v;
  }
  linearRampToValueAtTime(v: number, t: number) {
    this.calls.push(["lin", v, t]);
    this.value = v;
  }
  setTargetAtTime(v: number, t: number) {
    this.calls.push(["target", v, t]);
    this.value = v;
  }
  cancelScheduledValues() {}
}

class FakeNode {
  connect<T>(n: T) {
    return n;
  }
  disconnect() {}
}

class FakeSource extends FakeNode {
  started?: number;
  stopped?: number;
  onended: (() => void) | null = null;
  start(t = 0) {
    this.started = t;
  }
  stop(t = 0) {
    this.stopped = t;
  }
}

class FakeOsc extends FakeSource {
  type = "sine";
  frequency = new FakeParam();
}

class FakeCtx {
  currentTime = 0;
  state = "suspended";
  destination = new FakeNode();
  oscs: FakeOsc[] = [];
  gains: { gain: FakeParam }[] = [];
  noises: FakeSource[] = [];
  resume = vi.fn(async () => {
    this.state = "running";
  });
  createOscillator() {
    const o = new FakeOsc();
    this.oscs.push(o);
    return o;
  }
  createGain() {
    const g = Object.assign(new FakeNode(), { gain: new FakeParam() });
    this.gains.push(g);
    return g;
  }
  createBiquadFilter() {
    return Object.assign(new FakeNode(), {
      type: "lowpass",
      frequency: new FakeParam(),
      Q: new FakeParam(),
    });
  }
  createBuffer(_c: number, length: number) {
    return { getChannelData: () => new Float32Array(length) };
  }
  createBufferSource() {
    const s = Object.assign(new FakeSource(), { buffer: null as unknown });
    this.noises.push(s);
    return s;
  }
  sampleRate = 8000;
}

let ctx: FakeCtx;
let made: number;
let engine: SoundEngine;

beforeEach(() => {
  vi.useFakeTimers();
  made = 0;
  engine = new SoundEngine(() => {
    made++;
    ctx = new FakeCtx();
    return ctx as unknown as AudioContext;
  });
});

describe("SoundEngine", () => {
  it("creates no AudioContext and plays nothing before the first gesture", () => {
    engine.playDialogueBlip();
    engine.playStep();
    engine.playBump();
    engine.playModalOpen();
    expect(made).toBe(0);
  });

  it("creates and resumes the context on unlock, then starts the town loop", () => {
    engine.unlock();
    expect(made).toBe(1);
    expect(ctx.resume).toHaveBeenCalled();
    vi.advanceTimersByTime(200);
    expect(ctx.oscs.length).toBeGreaterThan(0);
    engine.unlock();
    expect(made).toBe(1);
  });

  it("plays nothing while muted, and muting stops every live sound and the loop", () => {
    engine.setMuted(true);
    engine.unlock();
    engine.playDialogueBlip();
    vi.advanceTimersByTime(500);
    expect(ctx.oscs.length).toBe(0);

    engine.setMuted(false);
    vi.advanceTimersByTime(200);
    engine.playBump();
    const live = ctx.oscs.length;
    expect(live).toBeGreaterThan(0);
    engine.setMuted(true);
    expect(ctx.oscs.every((o) => o.stopped !== undefined)).toBe(true);
    ctx.currentTime = 5;
    vi.advanceTimersByTime(2000);
    expect(ctx.oscs.length).toBe(live);
  });

  it("blip is a square wave from 880 Hz to 1100 Hz over 35 ms, with no pops", () => {
    engine.setMuted(true);
    engine.unlock();
    engine.setMuted(false);
    engine.stopMusicForTest();
    engine.playDialogueBlip();
    const o = ctx.oscs.at(-1)!;
    expect(o.type).toBe("square");
    expect(o.frequency.calls[0]).toEqual(["set", 880, 0]);
    expect(o.frequency.calls.at(-1)?.slice(0, 2)).toEqual(["exp", 1100]);
    const env = ctx.gains.at(-1)!.gain.calls;
    expect(env[0][1]).toBeGreaterThan(0);
    expect(env.at(-1)![2]).toBeCloseTo(0.035, 3);
  });

  it("door / modal chime goes E5 then B5", () => {
    engine.unlock();
    engine.stopMusicForTest();
    const before = ctx.oscs.length;
    engine.playModalOpen();
    const [a, b] = ctx.oscs.slice(before);
    expect(a.frequency.value).toBeCloseTo(noteFreq("E5"), 1);
    expect(b.frequency.value).toBeCloseTo(noteFreq("B5"), 1);
    expect(b.started!).toBeGreaterThan(a.started!);
  });

  it("bump is a low triangle thud, select a 660 Hz square, step a filtered noise burst", () => {
    engine.unlock();
    engine.stopMusicForTest();
    engine.playBump();
    expect(ctx.oscs.at(-1)!.type).toBe("triangle");
    expect(ctx.oscs.at(-1)!.frequency.calls[0][1]).toBe(110);
    engine.playMenuSelect();
    expect(ctx.oscs.at(-1)!.type).toBe("square");
    expect(ctx.oscs.at(-1)!.frequency.calls[0][1]).toBe(660);
    engine.playStep();
    expect(ctx.noises.length).toBe(1);
  });

  it("ducks the music to half while something is open and restores it after", () => {
    engine.unlock();
    const music = engine.musicGainForTest() as unknown as { gain: FakeParam };
    const full = music.gain.value;
    engine.setDucked(true);
    expect(music.gain.calls.at(-1)?.[1]).toBeCloseTo(full / 2);
    engine.setDucked(false);
    expect(music.gain.calls.at(-1)?.[1]).toBeCloseTo(full);
  });
});

describe("town loop", () => {
  it("is 16 bars of eighth notes on every voice, at gentle volumes", () => {
    for (const voice of MUSIC.voices) {
      const steps = voice.notes.reduce((n, [, len]) => n + len, 0);
      expect(steps, voice.name).toBe(16 * 8);
    }
    for (const v of MUSIC.voices) expect(v.gain).toBeLessThanOrEqual(0.06);
    expect(
      MUSIC.voices.find((v) => v.name === "lead")!.gain,
    ).toBeGreaterThanOrEqual(0.04);
    expect(
      MUSIC.voices.find((v) => v.name === "bass")!.gain,
    ).toBeGreaterThanOrEqual(0.04);
  });
});
