"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { HeroCopy } from "./hero-copy";

/** Variant A — typography-led, with the monochrome portrait and brand marks. */
export function HeroA() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, reduce ? 0 : 60]);

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28">
      <HeroBackdrop />
      <div className="container-page grid items-center gap-14 lg:grid-cols-[1.25fr_1fr]">
        <HeroCopy />
        <motion.div style={{ y }} className="relative mx-auto w-full max-w-[400px]">
          {/* orange disc echoing the branded portraits, peeking out behind the photo card */}
          <motion.div
            aria-hidden
            initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute -right-[14%] -bottom-[10%] aspect-square w-[78%] rounded-full bg-[radial-gradient(circle_at_35%_30%,oklch(0.82_0.17_62),var(--accent)_55%,oklch(0.55_0.17_40))]"
          />
          <div
            aria-hidden
            className="absolute -top-[8%] -left-[12%] aspect-square w-[70%] rounded-full border border-accent/30"
          />
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: -2 }}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-[28px] border border-border-strong shadow-[0_40px_80px_-30px_rgb(0_0_0/0.65)]"
          >
            <Image
              src="/images/profile/mono-portrait.webp"
              alt="Portrait of Akshit Sharma in black and white, wearing glasses and a dark turtleneck."
              width={1122}
              height={1402}
              priority
              sizes="(min-width: 1024px) 400px, 80vw"
              className="h-auto w-full"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/80 to-transparent p-5 pt-16">
              <div>
                <p className="text-sm font-medium text-white">Akshit Sharma</p>
                <p className="font-mono text-[0.68rem] text-white/60">AI engineer · Delhi, IN</p>
              </div>
              <span className="font-mono text-xl font-semibold tracking-[-0.2em] text-white/80">{"///"}</span>
            </div>
          </motion.div>
          <span aria-hidden className="absolute -top-3 -left-3 size-6 bg-accent" />
          <FloatingChip className="top-[22%] -left-6 sm:-left-16" delay={0.9}>
            <span className="text-accent">●</span> BLOCKLY · 280 tests passing
          </FloatingChip>
          <FloatingChip className="top-[64%] -right-2 sm:-right-12" delay={1.05}>
            n8n + Claude · <span className="text-text-strong">−40% ops</span>
          </FloatingChip>
        </motion.div>
      </div>
    </section>
  );
}

export function HeroBackdrop() {
  return (
    <div aria-hidden className="absolute inset-0 -z-10">
      <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
      <div className="absolute -top-40 right-[-10%] size-[640px] rounded-full bg-accent opacity-[0.13] blur-[120px]" />
    </div>
  );
}

function FloatingChip({
  children,
  className,
  delay,
}: {
  children: React.ReactNode;
  className: string;
  delay: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={`absolute rounded-full border border-border bg-surface-1/90 px-3.5 py-2 font-mono text-[0.7rem] text-muted shadow-[0_12px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur ${className}`}
    >
      {children}
    </motion.div>
  );
}
