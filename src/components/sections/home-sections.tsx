import Link from "next/link";
import { ArrowRight, Gamepad2, Mail } from "lucide-react";
import { getProjects, skills, profile } from "@/lib/content";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { ProjectCard } from "@/components/ui/project-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { AskAIButton } from "./ask-ai-button";

const stackStrip = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
  "Supabase",
  "PostgreSQL",
  "Claude API",
  "OpenAI API",
  "n8n",
  "Make",
  "Godot 4",
  "Vercel",
];

export function StackMarquee() {
  const row = [...stackStrip, ...stackStrip];
  return (
    <div className="relative overflow-hidden border-y border-border py-5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <p className="sr-only">Tools I ship with: {stackStrip.join(", ")}.</p>
      <div className="flex w-max animate-[marquee_40s_linear_infinite] gap-10 motion-reduce:animate-none" aria-hidden>
        {row.map((s, i) => (
          <span key={i} className="flex items-center gap-10 font-mono text-sm text-muted">
            {s}
            <span className="size-1 rotate-45 bg-accent" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function FeaturedWork() {
  const projects = getProjects();
  const blockly = projects.find((p) => p.slug === "blockly")!;
  const others = projects.filter((p) => p.featured && p.slug !== "blockly");
  const soon = projects.filter((p) => p.comingSoon);
  return (
    <section className="container-page section-space" id="work">
      <SectionHeading
        index="01"
        label="Selected work"
        title={
          <>
            Things I&apos;ve <span className="serif-accent text-accent">shipped</span> — and what&apos;s
            on the way.
          </>
        }
        lead="Every project shows an honest Human ⟷ AI split: how much I designed and wrote, and how much AI generated before I reviewed and tested it."
        action={
          <ButtonLink href="/work" variant="secondary">
            All work <ArrowRight className="size-4" />
          </ButtonLink>
        }
      />
      <div className="grid gap-5 lg:grid-cols-12">
        <Reveal className="lg:col-span-7 lg:row-span-2">
          <ProjectCard project={blockly} size="lg" />
        </Reveal>
        {others.map((p, i) => (
          <Reveal key={p.slug} delay={0.08 * (i + 1)} className="lg:col-span-5">
            <ProjectCard project={p} />
          </Reveal>
        ))}
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        {soon.map((p, i) => (
          <Reveal key={p.slug} delay={0.06 * i}>
            <ProjectCard project={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const steps = [
  {
    n: "01",
    title: "Think",
    me: "Define the problem, the users and what “done” means. Sketch the architecture.",
    ai: "Pressure-tests the plan and lists edge cases I might miss.",
  },
  {
    n: "02",
    title: "Generate",
    me: "Write precise prompts, specs and the parts that need taste or care.",
    ai: "Drafts most of the code — components, plumbing, boilerplate.",
  },
  {
    n: "03",
    title: "Verify",
    me: "Review every diff, keep one source of truth, add tests (280 in BLOCKLY).",
    ai: "Helps write tests and explains failures; never decides what's correct.",
  },
  {
    n: "04",
    title: "Ship",
    me: "Release, measure and document — including the honest limits.",
    ai: "Speeds up release tooling, docs and the next iteration.",
  },
];

export function HowIBuild() {
  return (
    <section className="border-y border-border bg-surface-1/40">
      <div className="container-page section-space">
        <SectionHeading
          index="02"
          label="How I build"
          title={
            <>
              AI types fast. <span className="serif-accent">I make sure it&apos;s right.</span>
            </>
          }
          lead="A workflow that blends AI generation with engineering discipline — so speed never costs quality."
        />
        <ol className="grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={0.06 * i} className="flex flex-col gap-5 bg-bg p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-accent">{s.n}</span>
                <span className="h-px w-10 bg-border-strong" aria-hidden />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight">{s.title}</h3>
              <div className="space-y-3 text-sm">
                <p>
                  <span className="mb-1 block font-mono text-[0.68rem] tracking-wider text-human uppercase">
                    Me
                  </span>
                  <span className="text-text">{s.me}</span>
                </p>
                <p>
                  <span className="mb-1 block font-mono text-[0.68rem] tracking-wider text-ai-generated uppercase">
                    AI
                  </span>
                  <span className="text-muted">{s.ai}</span>
                </p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function SkillsSection() {
  return (
    <section className="container-page section-space">
      <SectionHeading
        index="03"
        label="Toolkit"
        title="What I build with."
        lead="Full-stack web, AI integrations, automation and game development — one person, end to end."
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((g, i) => (
          <Reveal key={g.group} delay={0.05 * i} className="card p-6">
            <h3 className="eyebrow !text-text-strong">{g.group}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li
                  key={s}
                  className="rounded-[var(--radius-sm)] border border-border bg-surface-2 px-2.5 py-1 text-sm text-text transition-colors hover:border-accent/50"
                >
                  {s}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function LabTeaser() {
  const cells = [
    1, 1, 1, 0, 0, 2, 2, 0,
    1, 0, 0, 0, 0, 2, 0, 0,
    0, 0, 3, 3, 0, 0, 4, 4,
    0, 0, 3, 0, 0, 0, 4, 4,
  ];
  const tone = ["bg-surface-2", "bg-accent", "bg-text-strong/80", "bg-ai-assisted", "bg-human"];
  return (
    <section className="container-page pb-[clamp(80px,12vw,160px)]">
      <Reveal>
        <Link
          href="/lab"
          className="group card relative grid items-center gap-8 overflow-hidden p-8 transition-colors hover:border-border-strong md:grid-cols-[1.2fr_1fr] md:p-12"
        >
          <div>
            <p className="eyebrow flex items-center gap-2">
              <Gamepad2 className="size-4 text-accent" /> Lab
            </p>
            <h2 className="mt-4 text-[clamp(1.8rem,2.4vw+1rem,2.75rem)] leading-[1.05] font-semibold tracking-[-0.03em]">
              Don&apos;t take my word for it — <span className="serif-accent text-accent">play</span>.
            </h2>
            <p className="mt-4 max-w-md text-muted">
              A tiny, browser version of the block puzzle at the heart of BLOCKLY. Place pieces,
              clear lines, chase combos.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent">
              Open the Lab <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
          <div className="grid grid-cols-8 gap-1.5 rounded-[var(--radius-lg)] border border-border bg-bg p-3" aria-hidden>
            {cells.map((c, i) => (
              <span
                key={i}
                className={`aspect-square rounded-[5px] ${tone[c]} transition-transform duration-300 group-hover:scale-95`}
                style={{ transitionDelay: `${(i % 8) * 20}ms` }}
              />
            ))}
          </div>
        </Link>
      </Reveal>
    </section>
  );
}

export function ClosingCTA() {
  return (
    <section className="relative isolate overflow-hidden border-t border-border">
      <div aria-hidden className="absolute inset-x-0 -bottom-40 -z-10 mx-auto size-[600px] rounded-full bg-accent opacity-[0.12] blur-[120px]" />
      <div className="container-page section-space text-center">
        <Reveal>
          <p className="eyebrow">{profile.availability}</p>
          <h2 className="mx-auto mt-5 max-w-3xl text-[clamp(2.2rem,4vw+1rem,4.25rem)] leading-[1.02] font-semibold tracking-[-0.04em]">
            Have something to <span className="serif-accent text-accent">build</span>?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
            A product, an internal automation, a game, or a team that needs an AI-fluent engineer —
            let&apos;s talk.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/contact" size="lg">
              <Mail className="size-4" /> Start a conversation
            </ButtonLink>
            <AskAIButton />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
