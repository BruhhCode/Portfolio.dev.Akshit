"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, type CSSProperties } from "react";
import { HeroBackdrop } from "./hero-a";
import { HeroCopy } from "./hero-copy";

const S = 64; // cube size in px

type Tone = "accent" | "light" | "dark";
const tones: Record<Tone, [string, string, string]> = {
  // [front/back, sides, top/bottom]
  accent: ["oklch(0.74 0.19 52)", "oklch(0.62 0.18 45)", "oklch(0.84 0.15 65)"],
  light: ["oklch(0.93 0.005 270)", "oklch(0.78 0.006 270)", "oklch(0.99 0 0)"],
  dark: ["oklch(0.26 0.008 270)", "oklch(0.2 0.007 270)", "oklch(0.34 0.01 270)"],
};

function Cube({ x, y, z, tone }: { x: number; y: number; z: number; tone: Tone }) {
  const [f, s, t] = tones[tone];
  const face = (transform: string, bg: string): CSSProperties => ({
    position: "absolute",
    width: S,
    height: S,
    background: bg,
    transform,
    borderRadius: 10,
    boxShadow: "inset 0 0 0 1px oklch(1 0 0 / 0.12), inset 0 -8px 16px oklch(0 0 0 / 0.18)",
    backfaceVisibility: "hidden",
  });
  const h = S / 2;
  return (
    <div
      className="absolute"
      style={{
        width: S,
        height: S,
        transformStyle: "preserve-3d",
        transform: `translate3d(${x * S}px, ${y * S}px, ${z * S}px)`,
      }}
    >
      <div style={face(`translateZ(${h}px)`, f)} />
      <div style={face(`rotateY(180deg) translateZ(${h}px)`, f)} />
      <div style={face(`rotateY(90deg) translateZ(${h}px)`, s)} />
      <div style={face(`rotateY(-90deg) translateZ(${h}px)`, s)} />
      <div style={face(`rotateX(90deg) translateZ(${h}px)`, t)} />
      <div style={face(`rotateX(-90deg) translateZ(${h}px)`, s)} />
    </div>
  );
}

// A "T" piece + an "L" piece + loose blocks, like a BLOCKLY board mid-combo.
const cluster: { x: number; y: number; z: number; tone: Tone }[] = [
  { x: -1, y: 0, z: 0, tone: "accent" },
  { x: 0, y: 0, z: 0, tone: "accent" },
  { x: 1, y: 0, z: 0, tone: "accent" },
  { x: 0, y: 1, z: 0, tone: "accent" },
  { x: -1, y: -2, z: -1, tone: "light" },
  { x: -1, y: -1, z: -1, tone: "light" },
  { x: 0, y: -1, z: -1, tone: "light" },
  { x: 1.6, y: -2.2, z: 1, tone: "dark" },
  { x: -2.4, y: 1.6, z: 1, tone: "dark" },
  { x: 2.2, y: 1.8, z: -1.5, tone: "light" },
];

/** Variant B — interactive 3D blocks (pure CSS 3D, no WebGL) that follow the pointer. */
export function HeroB() {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rx = useSpring(useTransform(py, [-1, 1], [-38, 8]), { stiffness: 120, damping: 20 });
  const ry = useSpring(useTransform(px, [-1, 1], [-55, 35]), { stiffness: 120, damping: 20 });

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      px.set((e.clientX / window.innerWidth) * 2 - 1);
      py.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [px, py, reduce]);

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28">
      <HeroBackdrop />
      <div className="container-page grid items-center gap-14 lg:grid-cols-[1.2fr_1fr]">
        <HeroCopy />
        <div className="relative mx-auto aspect-square w-full max-w-[460px] [perspective:1100px]">
          <div
            aria-hidden
            className="absolute inset-[8%] rounded-full border border-accent/25"
          />
          <div
            aria-hidden
            className="absolute inset-[22%] rounded-full bg-accent opacity-25 blur-[70px]"
          />
          <motion.div
            aria-hidden
            className="absolute top-1/2 left-1/2"
            style={{
              transformStyle: "preserve-3d",
              rotateX: reduce ? -22 : rx,
              rotateY: reduce ? -28 : ry,
              x: -S / 2,
              y: -S / 2,
            }}
            initial={reduce ? false : { scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              style={{ transformStyle: "preserve-3d" }}
              animate={reduce ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              {cluster.map((c, i) => (
                <Cube key={i} {...c} />
              ))}
            </motion.div>
          </motion.div>
          {/* portrait badge */}
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="absolute right-[2%] bottom-[4%] flex items-center gap-3 rounded-full border border-border bg-surface-1/90 py-1.5 pr-4 pl-1.5 shadow-[0_12px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur"
          >
            <Image
              src="/images/profile/brand-orange-polo.webp"
              alt="Akshit Sharma"
              width={44}
              height={44}
              className="size-11 rounded-full object-cover"
            />
            <span className="text-left leading-tight">
              <span className="block text-sm font-medium text-text-strong">Akshit Sharma</span>
              <span className="block font-mono text-[0.68rem] text-muted">move your cursor ↗</span>
            </span>
          </motion.div>
          <span aria-hidden className="absolute top-[4%] left-[6%] size-4 bg-accent" />
          <span
            aria-hidden
            className="absolute top-[30%] right-0 font-mono text-xl font-semibold tracking-[-0.2em] text-text-strong/70"
          >
            {"///"}
          </span>
        </div>
      </div>
    </section>
  );
}
