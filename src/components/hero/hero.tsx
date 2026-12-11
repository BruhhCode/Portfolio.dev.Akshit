"use client";

import Image from "next/image";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useCallback, useState } from "react";
import { profile } from "@/content/profile";
import { uiEvents } from "@/lib/utils";
import { BlockWall, WALL_WORDS } from "./block-wall";

/** Home hero: a cobalt panel whose centrepiece is the interactive block wall. */
export function Hero() {
  const [word, setWord] = useState<string>(WALL_WORDS[0]);
  const onWordChange = useCallback((w: string) => setWord(w), []);

  return (
    <section className="px-2 pt-[72px] sm:px-3">
      <div className="relative isolate overflow-hidden rounded-[var(--radius-xl)] bg-cobalt text-white">
        {/* Faint board grid: the wall sits on the same grid as the game it comes from. */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(to_right,rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:calc(100%/24)_calc(100%/24)] [mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
        />
        <div className="container-page pt-10 pb-8 md:pt-16 md:pb-10">
          <BlockWall onWordChange={onWordChange} />
          <p className="sr-only" aria-live="polite">
            The wall now reads {word}.
          </p>

          <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="flex items-start gap-4 sm:gap-6">
              <Image
                src="/images/profile/mono-square.jpg"
                alt="Akshit Sharma"
                width={160}
                height={160}
                priority
                className="mt-1 size-14 shrink-0 rounded-full object-cover ring-4 ring-butter sm:size-20"
              />
              <div>
                <h1 className="display max-w-[26ch] text-[clamp(1.35rem,1.5vw+0.85rem,2.2rem)] leading-[1.08] !text-white [font-stretch:108%]">
                  {profile.name} builds websites, products and games with AI and hand-written code.
                </h1>
                <p className="mt-4 max-w-[58ch] text-[1.05rem] leading-relaxed text-white/80">
                  AI writes much of the code. I own the design, the architecture and the tests — 280
                  of them in my last game.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 lg:flex-col lg:items-stretch">
              <Link
                href="/work"
                className="inline-flex h-13 items-center justify-center rounded-full bg-butter px-7 text-base font-semibold text-ink transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                See my work
              </Link>
              <button
                type="button"
                onClick={() => uiEvents.openChat()}
                className="inline-flex h-13 items-center justify-center gap-2 rounded-full border border-white/35 px-7 text-base font-semibold text-white transition-colors hover:bg-white hover:text-cobalt"
              >
                <Sparkles className="size-4" aria-hidden /> Ask my AI
              </button>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-sm text-white/75">
            <p className="flex items-center gap-2.5">
              <span aria-hidden className="size-2.5 rounded-[3px] bg-mint" />
              {profile.availability}
            </p>
            <p aria-hidden>Tap or click the blocks to rebuild them</p>
          </div>
        </div>
      </div>
    </section>
  );
}
