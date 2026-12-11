import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { experience, getProject, getProjects, profile } from "@/lib/content";
import { ButtonLink } from "@/components/ui/button";
import { SplitBar } from "@/components/ui/split-bar";
import { AskAIButton } from "@/components/sections/ask-ai-button";
import { Route } from "@/components/journey/route";
import { Stop } from "@/components/journey/stop";

export default function Home() {
  const blockly = getProject("blockly")!;
  const deals = getProject("deal-canvas")!;
  const ibra = experience[0];
  const clientSites = getProjects().filter((p) => p.comingSoon);

  return (
    <Route>
      {/* Dawn: who, what, and an invitation to follow the route. */}
      <section
        aria-labelledby="hero-title"
        className="relative overflow-hidden bg-[linear-gradient(to_bottom,var(--color-dawn),var(--color-morning))]"
      >
        {/* Morning sun: a clear disc with a soft glow, clear of the headline. */}
        <div aria-hidden className="absolute top-[18%] right-[6%] hidden lg:block">
          <div className="size-[300px] rounded-full bg-[radial-gradient(circle,rgb(246_181_59/0.35),rgb(246_181_59/0)_68%)]" />
          <div className="absolute inset-[78px] rounded-full bg-[radial-gradient(circle_at_40%_35%,#ffe3a1,var(--color-sun))]" />
        </div>
        <div className="container-page relative pt-32 md:pt-36">
          <p className="text-lg font-semibold text-text-strong">Hi, I&apos;m {profile.name}.</p>
          <h1
            id="hero-title"
            className="display mt-4 max-w-[16ch] text-[clamp(2.6rem,4.6vw+0.6rem,5.1rem)]"
          >
            I build websites, products and games with AI and hand-written code.
          </h1>
          <p className="mt-7 max-w-[54ch] text-lg leading-relaxed text-text">
            This page is the route so far, from my first year at university to what I&apos;m
            building now. AI writes much of my code; I own the design, the architecture and the
            tests.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/work" size="lg">
              See all work
            </ButtonLink>
            <AskAIButton />
          </div>
        </div>

        {/* The route starts at me. */}
        <div className="container-page relative grid grid-cols-[36px_1fr] gap-x-4 pt-20 pb-6 md:grid-cols-[1fr_200px_1fr] md:gap-x-0 md:pt-14">
          <div className="flex justify-center md:col-start-2">
            <Image
              data-route-point
              src="/images/profile/mono-square.jpg"
              alt=""
              width={112}
              height={112}
              priority
              className="relative z-20 size-12 rounded-full object-cover ring-4 ring-sun md:size-16"
            />
          </div>
          <p className="flex items-center gap-2 self-center text-sm font-medium text-text md:col-start-3 md:pl-6">
            <ArrowDown className="size-4" aria-hidden /> Scroll to follow the route
          </p>
        </div>
      </section>

      <Stop
        id="start"
        sky={["var(--color-morning)", "var(--color-noon)"]}
        side="right"
        big="2022"
        label="Where it started"
        title="DIT University, Dehradun"
      >
        <p>
          {profile.education.degree}. Four years of computer science, and the place I started
          building real software.
        </p>
      </Stop>

      <Stop
        id="deal-canvas"
        sky={["var(--color-noon)", "var(--color-apricot)"]}
        side="left"
        big="Live"
        label="A product people use"
        title={deals.title}
      >
        <p>{deals.overview}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Built with">
          {deals.stack.slice(0, 5).map((s) => (
            <li key={s} className="rounded-full border border-text-strong/20 px-3 py-1 text-sm">
              {s}
            </li>
          ))}
        </ul>
        {deals.contribution && <SplitBar value={deals.contribution} className="mt-6" />}
        <div className="mt-7 flex flex-wrap gap-3">
          {deals.links?.live && (
            <ButtonLink href={deals.links.live} external>
              Visit dealscanvas.com <ArrowUpRight className="size-4" aria-hidden />
            </ButtonLink>
          )}
          <ButtonLink href="/work/deal-canvas" variant="secondary">
            Read the case study
          </ButtonLink>
        </div>
      </Stop>

      <Stop
        id="ibra"
        sky={["var(--color-apricot)", "var(--color-peach)"]}
        side="right"
        big="2026"
        label="First full-time role"
        title={ibra.org}
      >
        <p>
          {ibra.role}, {ibra.period}. I build the AI products and the automations the company
          runs on.
        </p>
        <p className="mt-6 flex items-baseline gap-4">
          <span className="display text-[clamp(3.5rem,6vw,5rem)] text-text-strong">40%</span>
          <span className="max-w-[24ch] leading-snug">
            less operational overhead from the n8n and Make workflows I built.
          </span>
        </p>
        <ul className="mt-6 space-y-2.5">
          {ibra.points.slice(0, 3).map((p) => (
            <li key={p} className="flex gap-3">
              <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-text-strong" />
              {p}
            </li>
          ))}
        </ul>
        <div className="mt-7">
          <ButtonLink href="/work/ibra-automation" variant="secondary">
            Read the case study
          </ButtonLink>
        </div>
      </Stop>

      <Stop
        id="blockly"
        sky={["var(--color-peach)", "var(--color-rose)"]}
        side="left"
        big="2026"
        label="A game, designed and built solo"
        title={blockly.title}
      >
        <p>{blockly.tagline} Three modes, 15 Adventure levels, and a logical board as the single source of truth.</p>
        {blockly.cover && (
          <Image
            src={blockly.cover}
            alt={blockly.coverAlt ?? ""}
            width={1200}
            height={750}
            sizes="(min-width: 768px) 520px, 90vw"
            className="mt-6 aspect-[16/10] w-full rounded-[var(--radius-lg)] object-cover shadow-[0_30px_60px_-30px_rgb(14_34_56/0.6)]"
          />
        )}
        <dl className="mt-6 grid grid-cols-3 gap-4">
          {blockly.metrics?.slice(0, 3).map((m) => (
            <div key={m.label}>
              <dd className="display text-[clamp(1.6rem,2.4vw,2.2rem)] text-text-strong">{m.value}</dd>
              <dt className="mt-1 text-sm leading-snug">{m.label}</dt>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/work/blockly">Read the case study</ButtonLink>
          <ButtonLink href="/lab" variant="secondary">
            Play a mini version
          </ButtonLink>
        </div>
      </Stop>

      <Stop
        id="graduated"
        sky={["var(--color-rose)", "var(--color-rose)"]}
        side="right"
        big="2026"
        label="Milestone"
        title="Graduated"
      >
        <p>
          {profile.education.degree}, {profile.education.school}, finished alongside a full-time
          role and a game at release candidate.
        </p>
      </Stop>

      {/* Sunset: the route crosses the horizon into the night. */}
      <div
        aria-hidden
        className="relative h-[clamp(200px,24vw,320px)] overflow-hidden bg-[linear-gradient(to_bottom,var(--color-rose),var(--color-mauve)_35%,var(--color-dusk))]"
      >
        <div className="absolute bottom-[-30%] left-1/2 size-[clamp(200px,26vw,360px)] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#ffd27a,var(--color-sun)_45%,rgb(246_181_59/0)_70%)] opacity-90" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-starlight/30" />
      </div>

      <Stop
        id="now"
        tone="night"
        sky={["var(--color-dusk)", "var(--color-night)"]}
        side="left"
        big="Now"
        label="On the road right now"
        title="Three client sites on the way"
      >
        <p>
          Company websites in progress. Each gets a full case study, with its Human ⟷ AI split,
          when it goes live.
        </p>
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {clientSites.map((p) => (
            <li key={p.slug} className="flex items-center justify-between gap-4 py-4">
              <span className="text-lg font-bold text-text-strong">{p.title}</span>
              <span className="text-sm text-muted">{p.kind}, in progress</span>
            </li>
          ))}
        </ul>
        <p className="mt-6">
          How I work on all of them: AI drafts most of the code; I write the specs, make the
          design and architecture calls, review every diff and test what ships.
        </p>
      </Stop>

      <Stop
        id="next"
        tone="night"
        sky={["var(--color-night)", "var(--color-midnight)"]}
        side="right"
        big="Next"
        label="The next stop"
        title="Your project?"
        className="stars"
      >
        <p>
          {profile.availability}. A product, an internal automation, a game, or a team that needs
          an AI-fluent engineer: tell me where you&apos;re headed.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/contact" size="lg">
            <Mail className="size-4" aria-hidden /> Start a conversation
          </ButtonLink>
          <AskAIButton />
        </div>
        <Link
          href="/work"
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-text-strong underline-offset-4 hover:underline"
        >
          Or see everything I&apos;ve built <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Stop>
    </Route>
  );
}
