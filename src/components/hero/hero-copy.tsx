"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { profile } from "@/content/profile";
import { uiEvents } from "@/lib/utils";
import { Button, ButtonLink } from "@/components/ui/button";
import { Magnetic, WordReveal } from "@/components/ui/motion";

/** Shared hero copy so both hero variants say exactly the same thing. */
export function HeroCopy() {
  const reduce = useReducedMotion();
  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <div className="relative z-10">
      <motion.p
        {...fade(0)}
        className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-1/70 px-3 py-1.5 font-mono text-xs text-muted backdrop-blur"
      >
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-accent" />
        </span>
        Available · full-time & freelance
      </motion.p>

      <h1 className="mt-7 text-[clamp(2.5rem,4.1vw+0.75rem,4.6rem)] leading-[0.98] font-semibold tracking-[-0.04em]">
        <WordReveal>
          {[
            "Building",
            "with",
            <span key="ai" className="serif-accent text-accent">
              AI.
            </span>,
          ]}
        </WordReveal>
        <br />
        <WordReveal>
          {[
            "Shipping",
            "like",
            "an",
            <span key="eng" className="serif-accent">
              engineer.
            </span>,
          ]}
        </WordReveal>
      </h1>

      <motion.p
        {...fade(0.45)}
        className="mt-7 max-w-xl text-[clamp(1.05rem,0.6vw+0.95rem,1.3rem)] leading-relaxed text-muted"
      >
        I&apos;m <span className="text-text-strong">{profile.name}</span> — an AI engineer and
        full-stack developer. I build products, the automations companies run on, and mobile
        games. AI writes a lot of the code; I own the design, the architecture and the tests.
      </motion.p>

      <motion.div {...fade(0.55)} className="mt-9 flex flex-wrap items-center gap-3">
        <Magnetic>
          <ButtonLink href="/work" size="lg">
            See my work
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </ButtonLink>
        </Magnetic>
        <Button variant="secondary" size="lg" onClick={() => uiEvents.openChat()}>
          <Sparkles className="size-4 text-accent" /> Ask my AI anything
        </Button>
      </motion.div>

      <motion.dl
        {...fade(0.7)}
        className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-border pt-6"
      >
        {[
          ["280", "tests in my game"],
          ["40%", "ops overhead cut"],
          ["3", "client sites in build"],
        ].map(([v, l]) => (
          <div key={l}>
            <dt className="sr-only">{l}</dt>
            <dd className="font-mono text-2xl font-medium text-text-strong tabular-nums">{v}</dd>
            <dd className="mt-1 text-xs text-muted">{l}</dd>
          </div>
        ))}
      </motion.dl>
    </div>
  );
}
