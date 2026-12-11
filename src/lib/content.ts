import { z } from "zod";
import { projectsData } from "@/content/projects";
import { educationTimeline, experience, profile, skills } from "@/content/profile";

const Contribution = z
  .object({
    human: z.number().min(0).max(100),
    aiAssisted: z.number().min(0).max(100),
    aiGenerated: z.number().min(0).max(100),
  })
  .refine((c) => c.human + c.aiAssisted + c.aiGenerated === 100, {
    message: "contribution must add up to 100",
  });

const Project = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  tagline: z.string().max(120),
  kind: z.string(),
  year: z.string().optional(),
  role: z.string(),
  status: z.enum(["live", "release-candidate", "production", "in-progress"]),
  statusLabel: z.string(),
  stack: z.array(z.string()),
  links: z.object({ live: z.url().optional(), repo: z.url().optional() }).optional(),
  cover: z.string().optional(),
  coverAlt: z.string().optional(),
  gallery: z.array(z.object({ src: z.string(), alt: z.string() })).optional(),
  featured: z.boolean().default(false),
  metrics: z.array(z.object({ value: z.string(), label: z.string() })).max(4).optional(),
  contribution: Contribution.optional(),
  aiNotes: z.string().optional(),
  overview: z.string().optional(),
  sections: z
    .array(z.object({ heading: z.string(), items: z.array(z.string()) }))
    .optional(),
  limits: z.array(z.string()).optional(),
  confidential: z.boolean().optional(),
  comingSoon: z.boolean().optional(),
});

export type ProjectInput = z.input<typeof Project>;
export type Project = z.output<typeof Project>;

// Validated once at module load: a bad content entry fails the build.
const projects: Project[] = z.array(Project).parse(projectsData);

export function getProjects() {
  return projects;
}

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** Projects that have a full case-study page. */
export function getCaseStudies() {
  return projects.filter((p) => !p.comingSoon);
}

export { profile, experience, educationTimeline, skills };

/** Plain-text knowledge base that grounds the Ask Akshit chat. */
export function getAIContext() {
  const lines: string[] = [];
  lines.push(`# ${profile.name}`);
  lines.push(`Role: ${profile.role}. Location: ${profile.location}.`);
  lines.push(`Availability: ${profile.availability}.`);
  lines.push(`Contact: email ${profile.email}; LinkedIn ${profile.links.linkedin}.`);
  lines.push(`Languages: ${profile.languages.join(", ")}.`);
  lines.push(
    `Education: ${profile.education.degree}, ${profile.education.school} (${profile.education.years}).`,
  );
  lines.push(`Summary: ${profile.summary}`);
  lines.push("\n## Experience");
  for (const e of experience) {
    lines.push(`- ${e.role} at ${e.org} (${e.period}):`);
    for (const p of e.points) lines.push(`  - ${p}`);
  }
  lines.push("\n## Skills");
  for (const g of skills) lines.push(`- ${g.group}: ${g.items.join(", ")}`);
  lines.push("\n## Projects");
  for (const p of projects) {
    lines.push(`### ${p.title} (${p.kind}; status: ${p.statusLabel})`);
    lines.push(p.tagline);
    if (p.role) lines.push(`Role: ${p.role}`);
    if (p.stack.length) lines.push(`Stack: ${p.stack.join(", ")}`);
    if (p.links?.live) lines.push(`Live: ${p.links.live}`);
    if (p.overview) lines.push(p.overview);
    for (const s of p.sections ?? []) {
      lines.push(`${s.heading}:`);
      for (const i of s.items) lines.push(`- ${i}`);
    }
    if (p.metrics?.length)
      lines.push(`Metrics: ${p.metrics.map((m) => `${m.value} ${m.label}`).join("; ")}`);
    if (p.contribution)
      lines.push(
        `Human/AI split: human ${p.contribution.human}%, AI-assisted ${p.contribution.aiAssisted}%, AI-generated ${p.contribution.aiGenerated}%.`,
      );
    if (p.aiNotes) lines.push(`How AI was used: ${p.aiNotes}`);
    if (p.limits?.length) lines.push(`Honest limits: ${p.limits.join(" ")}`);
    if (p.comingSoon) lines.push("Details not public yet; site is in progress.");
  }
  return lines.join("\n");
}
