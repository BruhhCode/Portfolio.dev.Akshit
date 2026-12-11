import type { Metadata } from "next";
import { Reveal } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "How this site is built",
  description: "The stack, architecture and AI-assisted workflow behind akshit.dev.",
};

const stack = [
  ["Framework", "Next.js 16 (App Router, Cache Components) on React 19"],
  ["Language", "TypeScript, strict"],
  ["Styling", "Tailwind CSS v4 with design tokens as CSS variables (OKLCH)"],
  ["Motion", "Motion for React + CSS — every animation respects reduced-motion"],
  ["AI", "Vercel AI SDK 7 through AI Gateway, streaming, grounded only in this site's content"],
  ["Content", "Typed TypeScript content validated with Zod at build time"],
  ["Hosting", "Vercel — preview deploy per branch, staging, then production"],
];

const decisions = [
  {
    t: "One source of truth feeds people and the AI",
    b: "Projects, skills and experience live in typed content files. The same files render these pages and build the Ask Akshit knowledge base, so the assistant can't drift from what the site says.",
  },
  {
    t: "No vector database",
    b: "The whole knowledge base is a few thousand tokens, so it goes straight into the system prompt. Simpler, cheaper and more accurate than retrieval at this size.",
  },
  {
    t: "Static by default",
    b: "Every page is prerendered. Only the chat endpoint and the contact form run on the server, and both validate input and fail gracefully.",
  },
  {
    t: "Guardrails on the assistant",
    b: "Input and turn limits, rate limiting, a server-owned system prompt, no tools with side effects, and a clear 'AI can be wrong' label.",
  },
  {
    t: "Built with AI, reviewed by me",
    b: "Like my other work, much of this code was AI-generated from detailed specs (architecture, UI/UX and design docs written first), then reviewed, tested and refined by hand.",
  },
];

export default function HowBuiltPage() {
  return (
    <div className="container-page pt-32 pb-10 md:pt-40">
      <p className="eyebrow">Colophon</p>
      <h1 className="mt-4 max-w-3xl text-[clamp(2.4rem,4vw+1rem,4.5rem)] leading-[1.02] font-semibold tracking-[-0.04em]">
        How this site is <span className="serif-accent text-accent">built</span>.
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-muted">
        For the developers in the room: the stack, the decisions, and how AI fits into the workflow.
      </p>

      <section className="mt-16 grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 className="eyebrow">Stack</h2>
          <dl className="mt-6 divide-y divide-border border-y border-border">
            {stack.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_1fr] gap-4 py-4 text-sm">
                <dt className="font-mono text-muted">{k}</dt>
                <dd className="text-text">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="eyebrow">Decisions</h2>
          <ol className="mt-6 space-y-5">
            {decisions.map((d, i) => (
              <Reveal as="li" key={d.t} delay={0.04 * i} className="card p-6">
                <span className="font-mono text-sm text-accent">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{d.t}</h3>
                <p className="mt-1.5 text-muted">{d.b}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
