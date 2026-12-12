/** How much the scene draws. Phones, small CPUs and reduced motion get the light tier. */
export type Tier = {
  level: "high" | "low";
  /** Sharp enough that a fence post casts a clean edge: about 150 shadow pixels per tile on desktop. */
  shadowMapSize: 4096 | 2048;
  sparkles: boolean;
  sway: boolean;
  maxDpr: 2 | 1.5;
};

export function pickTier(env: {
  coarsePointer: boolean;
  reducedMotion: boolean;
  cores: number;
}): Tier {
  const low = env.coarsePointer || env.reducedMotion || env.cores <= 4;
  return {
    level: low ? "low" : "high",
    shadowMapSize: low ? 2048 : 4096,
    sparkles: !low && !env.reducedMotion,
    sway: !env.reducedMotion,
    maxDpr: low ? 1.5 : 2,
  };
}

/** Reads the browser. Client only. */
export function detectTier(reducedMotion: boolean): Tier {
  return pickTier({
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
    reducedMotion,
    cores: navigator.hardwareConcurrency || 4,
  });
}
