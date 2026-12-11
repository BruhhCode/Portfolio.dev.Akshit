"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * Honour the visitor's reduced-motion setting everywhere: Motion skips transform/layout
 * animations (keeping opacity fades). Doing it here — not with per-component branches —
 * keeps server and client markup identical, so hydration never mismatches.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
