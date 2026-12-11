import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { educationTimeline, experience, profile, skills } from "@/lib/content";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "About",
  description: `About ${profile.name}: AI engineer and full-stack developer, B.Tech CSE (Data Science) from DIT University.`,
};

const principles = [
  {
    title: "AI drafts, I decide.",
    body: "AI writes a lot of my code. Architecture, data models, game rules and anything users touch are my calls.",
  },
  {
    title: "Tests are the contract.",
    body: "AI-written code has to prove itself. BLOCKLY ships with 280 headless tests for exactly that reason.",
  },
  {
    title: "One source of truth.",
    body: "Logic lives in one place — visuals never decide whether a move is valid, and the UI never owns the data.",
  },
  {
    title: "Say the limits out loud.",
    body: "Every case study lists what isn't done yet. Honesty is faster than surprises.",
  },
];

export default function AboutPage() {
  const timeline = [...experience, ...educationTimeline];
  return (
    <div className="pt-32 md:pt-40">
      <section className="container-page grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
        <div>
          <p className="eyebrow">About</p>
          <h1 className="mt-4 text-[clamp(2.4rem,4vw+1rem,4.5rem)] leading-[1.02] font-semibold tracking-[-0.04em]">
            I&apos;m Akshit — I turn ideas into <span className="serif-accent text-accent">shipped</span>{" "}
            software.
          </h1>
          <div className="mt-6 max-w-xl space-y-4 text-lg leading-relaxed text-muted">
            <p>
              I&apos;m an AI engineer and full-stack developer based in the {profile.location}. I
              graduated in Computer Science & Engineering (Data Science) from DIT University,
              Dehradun, in 2026.
            </p>
            <p>
              Today I work at IBRA Digital Group, building AI products and the automations the
              company runs on. On my own time I build things like BLOCKLY, a 3D mobile puzzle game I
              designed and developed solo.
            </p>
            <p className="text-text">{profile.availability}.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/contact">Get in touch</ButtonLink>
            <ButtonLink href={profile.links.linkedin} external variant="secondary">
              LinkedIn <ArrowUpRight className="size-4" />
            </ButtonLink>
          </div>
        </div>
        <Reveal className="relative mx-auto w-full max-w-[420px]">
          <div className="overflow-hidden rounded-[28px] border border-border">
            <Image
              src="/images/profile/brand-orange-polo.webp"
              alt="Akshit Sharma smiling, wearing a black zip polo, in front of an orange circle on a dark background."
              width={1254}
              height={1254}
              priority
              sizes="(min-width: 1024px) 420px, 90vw"
              className="h-auto w-full"
            />
          </div>
          <dl className="absolute -bottom-6 left-6 flex gap-6 rounded-[var(--radius-lg)] border border-border bg-surface-1/95 px-5 py-3 backdrop-blur">
            <div>
              <dt className="eyebrow !text-[0.62rem]">Based in</dt>
              <dd className="text-sm text-text-strong">Delhi, India</dd>
            </div>
            <div>
              <dt className="eyebrow !text-[0.62rem]">Speaks</dt>
              <dd className="text-sm text-text-strong">{profile.languages.join(" · ")}</dd>
            </div>
          </dl>
        </Reveal>
      </section>

      <section className="container-page section-space">
        <p className="eyebrow">How I work with AI</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {principles.map((p, i) => (
            <Reveal key={p.title} delay={0.05 * i} className="card p-6 md:p-8">
              <span className="font-mono text-sm text-accent">0{i + 1}</span>
              <h2 className="mt-3 text-xl font-semibold tracking-tight">{p.title}</h2>
              <p className="mt-2 text-muted">{p.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-page grid gap-12 pb-[clamp(80px,12vw,160px)] lg:grid-cols-2">
        <div>
          <p className="eyebrow">Experience & education</p>
          <ol className="relative mt-8 space-y-10 border-l border-border pl-8">
            {timeline.map((t) => (
              <Reveal as="li" key={t.org} className="relative">
                <span
                  aria-hidden
                  className={`absolute top-1.5 -left-[37px] size-2.5 rounded-full ring-4 ring-bg ${t.current ? "bg-accent" : "bg-border-strong"}`}
                />
                <p className="font-mono text-xs text-muted">{t.period}</p>
                <h3 className="mt-1 text-lg font-semibold">{t.role}</h3>
                <p className="text-sm text-accent">{t.org}</p>
                <ul className="mt-3 space-y-1.5 text-sm text-muted">
                  {t.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </ol>
        </div>
        <div>
          <p className="eyebrow">Skills</p>
          <div className="mt-8 space-y-6">
            {skills.map((g) => (
              <div key={g.group}>
                <h3 className="text-sm font-medium text-text-strong">{g.group}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{g.items.join(" · ")}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
