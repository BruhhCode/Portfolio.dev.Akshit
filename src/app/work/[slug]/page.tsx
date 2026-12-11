import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, ShieldAlert } from "lucide-react";
import { getCaseStudies, getProject } from "@/lib/content";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { CoverFallback, StatusBadge } from "@/components/ui/project-card";
import { SplitBar } from "@/components/ui/split-bar";
import { AskAIButton } from "@/components/sections/ask-ai-button";

export function generateStaticParams() {
  return getCaseStudies().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.tagline,
    openGraph: p.cover ? { images: [{ url: p.cover }] } : undefined,
  };
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project || project.comingSoon) notFound();

  const all = getCaseStudies();
  const next = all[(all.findIndex((p) => p.slug === slug) + 1) % all.length];

  return (
    <article className="pt-28 md:pt-36">
      <div className="container-page">
        <Link
          href="/work"
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-text-strong"
        >
          <ArrowLeft className="size-4" /> All work
        </Link>

        <header className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-4">
              <StatusBadge project={project} />
              <span className="font-mono text-[0.7rem] tracking-wide text-muted uppercase">
                {project.kind}
              </span>
            </div>
            <h1 className="mt-4 text-[clamp(2.6rem,5vw+1rem,5.5rem)] leading-[0.98] font-semibold tracking-[-0.045em]">
              {project.title}
            </h1>
            <p className="mt-5 text-[clamp(1.1rem,0.8vw+0.9rem,1.4rem)] text-muted">{project.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {project.links?.live && (
              <ButtonLink href={project.links.live} external>
                Visit live site <ArrowUpRight className="size-4" />
              </ButtonLink>
            )}
            {project.links?.repo && (
              <ButtonLink href={project.links.repo} external variant="secondary">
                Source <ArrowUpRight className="size-4" />
              </ButtonLink>
            )}
          </div>
        </header>
      </div>

      <Reveal className="container-page mt-12">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-xl)] border border-border">
          {project.cover ? (
            <Image
              src={project.cover}
              alt={project.coverAlt ?? ""}
              fill
              priority
              sizes="(min-width: 1200px) 1136px, 100vw"
              className="object-cover"
            />
          ) : (
            <CoverFallback project={project} className="absolute inset-0 p-10" />
          )}
        </div>
      </Reveal>

      <div className="container-page mt-12 grid gap-12 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-14">
          {project.metrics && (
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-lg)] border border-border bg-border md:grid-cols-4">
              {project.metrics.map((m) => (
                <div key={m.label} className="bg-bg p-5">
                  <dd className="font-mono text-2xl font-medium text-text-strong tabular-nums md:text-3xl">
                    {m.value}
                  </dd>
                  <dt className="mt-1 text-sm text-muted">{m.label}</dt>
                </div>
              ))}
            </dl>
          )}

          {project.overview && (
            <Reveal>
              <h2 className="eyebrow">Overview</h2>
              <p className="mt-4 text-xl leading-relaxed text-text">{project.overview}</p>
            </Reveal>
          )}

          {project.contribution && (
            <Reveal className="card p-6 md:p-8">
              <h2 className="text-lg font-semibold">Human ⟷ AI split</h2>
              <p className="mt-1 mb-5 text-sm text-muted">
                An honest estimate of who did what on this project.
              </p>
              <SplitBar value={project.contribution} size="full" showLegend />
              {project.aiNotes && (
                <p className="mt-6 border-t border-border pt-5 text-sm leading-relaxed text-text">
                  {project.aiNotes}
                </p>
              )}
            </Reveal>
          )}

          {project.sections?.map((s) => (
            <Reveal key={s.heading}>
              <h2 className="text-2xl font-semibold tracking-tight">{s.heading}</h2>
              <ul className="mt-5 space-y-3">
                {s.items.map((item) => {
                  const [lead, ...rest] = item.split(/ — |: /);
                  const hasLead = rest.length > 0 && lead.length < 40;
                  return (
                    <li key={item} className="flex gap-3 leading-relaxed text-text">
                      <span className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-accent" aria-hidden />
                      <span>
                        {hasLead ? (
                          <>
                            <strong className="font-medium text-text-strong">{lead}</strong>
                            {" — "}
                            {item.slice(lead.length).replace(/^( — |: )/, "")}
                          </>
                        ) : (
                          item
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}

          {project.gallery?.map((g) => (
            <Reveal key={g.src}>
              <figure className="overflow-hidden rounded-[var(--radius-xl)] border border-border">
                <Image
                  src={g.src}
                  alt={g.alt}
                  width={1188}
                  height={1324}
                  sizes="(min-width: 1200px) 760px, 100vw"
                  className="h-auto w-full"
                />
              </figure>
            </Reveal>
          ))}

          {project.limits && (
            <Reveal className="rounded-[var(--radius-lg)] border border-accent/40 bg-accent-soft p-6 md:p-8">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <ShieldAlert className="size-5 text-accent" /> Honest limits
              </h2>
              <p className="mt-1 text-sm text-muted">What isn&apos;t done yet — said plainly.</p>
              <ul className="mt-4 space-y-2">
                {project.limits.map((l) => (
                  <li key={l} className="flex gap-3 text-text">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                    {l}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {project.confidential && (
            <p className="text-sm text-muted">
              Client and internal details are confidential; this summary sticks to what can be shared.
            </p>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card divide-y divide-border">
            <Meta label="Role">{project.role}</Meta>
            {project.year && <Meta label="Year">{project.year}</Meta>}
            <Meta label="Status">{project.statusLabel}</Meta>
            {project.stack.length > 0 && (
              <Meta label="Stack">
                <ul className="mt-1 flex flex-wrap gap-1.5">
                  {project.stack.map((s) => (
                    <li
                      key={s}
                      className="rounded-[var(--radius-sm)] border border-border bg-surface-2 px-2 py-0.5 font-mono text-[0.7rem] text-muted"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </Meta>
            )}
            <div className="p-5">
              <AskAIButton prompt={`Tell me more about ${project.title}.`} label="Ask AI about this" />
            </div>
          </div>
        </aside>
      </div>

      <div className="container-page mt-24">
        <Link
          href={`/work/${next.slug}`}
          className="group flex items-center justify-between gap-6 border-t border-border py-10"
        >
          <span>
            <span className="eyebrow">Next project</span>
            <span className="mt-2 block text-[clamp(1.8rem,3vw+1rem,3.5rem)] font-semibold tracking-[-0.035em] text-text-strong transition-colors group-hover:text-accent">
              {next.title}
            </span>
          </span>
          <ArrowRight className="size-8 shrink-0 text-muted transition-all group-hover:translate-x-1 group-hover:text-accent" />
        </Link>
      </div>
    </article>
  );
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="p-5">
      <p className="eyebrow">{label}</p>
      <div className="mt-1.5 text-sm text-text-strong">{children}</div>
    </div>
  );
}
