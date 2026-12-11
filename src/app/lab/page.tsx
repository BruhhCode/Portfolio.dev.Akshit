import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MiniBlocks } from "@/components/lab/mini-blocks";

export const metadata: Metadata = {
  title: "Lab",
  description: "Interactive experiments by Akshit Sharma — starting with a playable mini block puzzle.",
};

export default function LabPage() {
  return (
    <div className="container-page pt-32 pb-10 md:pt-40">
      <p className="eyebrow">Lab</p>
      <h1 className="mt-4 max-w-3xl text-[clamp(2.4rem,4vw+1rem,4.5rem)] leading-[1.02] font-semibold tracking-[-0.04em]">
        Experiments you can <span className="serif-accent text-accent">touch</span>.
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-muted">
        Small, working demos instead of screenshots. More coming soon.
      </p>

      <section className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <p className="font-mono text-sm text-accent">Experiment 01</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">Mini Blocks</h2>
          <p className="mt-4 leading-relaxed text-muted">
            A pocket-sized, browser version of the core loop from BLOCKLY, my Godot mobile game.
            Place pieces on an 8×8 board, clear full rows and columns, and keep a streak going for
            up to a ×5 multiplier.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-muted">
            <li>· Same architecture idea as the game: a logical board is the single source of truth.</li>
            <li>· Keyboard friendly — every cell and piece is a focusable button.</li>
            <li>· Your best score is saved in this browser.</li>
          </ul>
          <Link
            href="/work/blockly"
            className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
          >
            Read the BLOCKLY case study <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="card p-5 sm:p-8">
          <MiniBlocks />
        </div>
      </section>
    </div>
  );
}
