import type { Look } from "@/utils/palette";

/**
 * Toy-figure proportions in model units, feet on y = 0, facing +z.
 * About three and a half heads tall: big enough to read faces from the
 * tilted camera, long enough in the body to read as a person.
 */
export const FIGURE = {
  shoeH: 0.08,
  shoeL: 0.2,
  hipY: 0.46,
  legLength: 0.42,
  legR: 0.062,
  hipX: 0.075,
  waistY: 0.52,
  waistW: 0.26,
  shoulderY: 0.78,
  shoulderW: 0.36,
  /** Front-to-back thickness of the torso as a share of its width. */
  torsoDepth: 0.62,
  neckTop: 0.88,
  armLength: 0.4,
  headR: 0.19,
  /** Heads are a little taller than wide. */
  headStretch: 1.08,
  headY: 1.085,
  hair: 0.02,
} as const;

/** World size of a figure relative to a 1-unit tile. */
export const FIGURE_SCALE = 1.22;

/** Highest point of the figure in model units, including a bun or a cap. */
export function figureTop(extra?: Look["extra"]): number {
  const head = FIGURE.headY + FIGURE.headR * FIGURE.headStretch + FIGURE.hair;
  if (extra === "bun") return head + 0.05;
  if (extra === "cap") return head + 0.025;
  return head;
}
