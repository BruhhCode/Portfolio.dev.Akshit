import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { getProjects, skills, profile } from "@/lib/content";
import { ButtonLink } from "@/components/ui/button";
import { ProjectCard } from "@/components/ui/project-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { AskAIButton } from "./ask-ai-button";

export function FeaturedWork() {
  const projects = getProjects();
  const blockly = projects.find((p) => p.slug === "blockly")!;
  const others = projects.filter((p) => p.featured && p.slug !== "blockly");
  const soon = projects.filter((p) => p.comingSoon);
  return (
    <section className="container-page section-space" id="work">
      <SectionHeading
        title="Selected work"
        lead="Each project shows an honest Human ⟷ AI split: how much I designed and wrote myself, and how much AI generated before I reviewed and tested it."
        action={
          <ButtonLink href="/work" variant="secondary">
            All work <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
      />
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 lg:row-span-2">
          <ProjectCard project={blockly} size="lg" />
        </div>
        {others.map((p) => (
          <div key={p.slug} className="lg:col-span-5">
            <ProjectCard project={p} />
          </div>
        ))}
      </div>
      <h3 className="mt-16 mb-5 text-xl">In progress for clients</h3>
      <div className="grid gap-5 sm:grid-cols-3">
        {soon.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </section>
  );
}

const steps = [
  {
    title: "Think",
    color: "bg-flamingo text-ink",
    me: "Define the problem, the users and what “done” means. Sketch the architecture.",
    ai: "Pressure-tests the plan and lists edge cases I might miss.",
  },
  {
    title: "Generate",
    color: "bg-butter text-ink",
    me: "Write precise prompts, specs and the parts that need taste or care.",
    ai: "Drafts most of the code: components, plumbing, boilerplate.",
  },
  {
    title: "Verify",
    color: "bg-mint text-ink",
    me: "Review every diff, keep one source of truth, add tests (280 in BLOCKLY).",
    ai: "Helps write tests and explains failures. It never decides what's correct.",
  },
  {
    title: "Ship",
    color: "bg-cobalt text-white",
    me: "Release, measure and document, including the honest limits.",
    ai: "Speeds up release tooling, docs and the next iteration.",
  },
];

export function HowIBuild() {
  return (
    <section className="container-page section-space pt-0">
      <SectionHeading
        title="AI types fast. I make sure it's right."
        lead="Four steps on every project, so speed never costs quality."
      />
      <ol className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className="flex flex-col">
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className={`grid size-11 place-items-center rounded-[10px] font-display text-lg font-bold [font-stretch:120%] ${s.color}`}
              >
                {i + 1}
              </span>
              <h3 className="text-2xl">{s.title}</h3>
            </div>
            <dl className="mt-5 space-y-4 border-t border-border pt-5 text-[0.95rem]">
              <div>
                <dt className="text-sm font-semibold text-text-strong">Me</dt>
                <dd className="mt-1 text-text">{s.me}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-text-strong">AI</dt>
                <dd className="mt-1 text-muted">{s.ai}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function SkillsSection() {
  return (
    <section className="border-y border-border bg-surface-1">
      <div className="container-page section-space">
        <SectionHeading
          title="What I build with"
          lead="Full-stack web, AI integrations, automation and game development. One person, end to end."
        />
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((g) => (
            <div key={g.group}>
              <h3 className="text-lg">{g.group}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li
                    key={s}
                    className="rounded-full border border-border bg-bg px-3.5 py-1.5 text-sm text-text"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LabTeaser() {
  // A frozen moment from the game: four pieces on an 8×4 board.
  const cells = [
    1, 1, 1, 0, 0, 2, 2, 0,
    1, 0, 0, 0, 0, 2, 0, 0,
    0, 0, 3, 3, 0, 0, 4, 4,
    0, 0, 3, 0, 0, 0, 4, 4,
  ];
  const tone = ["bg-white/8", "bg-flamingo", "bg-butter", "bg-mint", "bg-paper"];
  return (
    <section className="section-space px-2 pt-0 sm:px-3">
      <Link
        href="/lab"
        className="group relative grid items-center gap-10 overflow-hidden rounded-[var(--radius-xl)] bg-ink p-8 text-white md:grid-cols-[1.2fr_1fr] md:p-14"
      >
        <div>
          <h2 className="display text-[clamp(2rem,3vw+1rem,3.4rem)] !text-white">
            Don&apos;t take my word for it. Play it.
          </h2>
          <p className="mt-5 max-w-md text-lg text-white/75">
            A small browser version of the block puzzle at the heart of BLOCKLY. Place pieces,
            clear lines, chase combos.
          </p>
          <span className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-butter px-6 font-semibold text-ink">
            Open the Lab
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </div>
        <div className="grid grid-cols-8 gap-1.5 rounded-[var(--radius-lg)] bg-white/5 p-3" aria-hidden>
          {cells.map((c, i) => (
            <span
              key={i}
              className={`aspect-square rounded-[6px] ${tone[c]} transition-transform duration-300 group-hover:-translate-y-1`}
              style={{ transitionDelay: `${(i % 8) * 25}ms` }}
            />
          ))}
        </div>
      </Link>
    </section>
  );
}

export function ClosingCTA() {
  return (
    <section className="container-page section-space pt-0">
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <h2 className="display text-[clamp(2.6rem,5vw+1rem,5.5rem)]">Have something to build?</h2>
          <p className="mt-6 max-w-xl text-lg text-muted">
            A product, an internal automation, a game, or a team that needs an AI-fluent engineer.{" "}
            {profile.availability}.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <ButtonLink href="/contact" size="lg">
            <Mail className="size-4" aria-hidden /> Start a conversation
          </ButtonLink>
          <AskAIButton />
        </div>
      </div>
    </section>
  );
}
