import { describe, expect, it } from "vitest";
import { getAIContext, getCaseStudies, getProjects, profile } from "@/lib/content";

describe("content", () => {
  const projects = getProjects();

  it("has unique slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("gives every case study an overview and every split adds to 100", () => {
    for (const p of getCaseStudies()) expect(p.overview, p.slug).toBeTruthy();
    for (const p of projects) {
      if (!p.contribution) continue;
      const { human, aiAssisted, aiGenerated } = p.contribution;
      expect(human + aiAssisted + aiGenerated, p.slug).toBe(100);
    }
  });

  it("only references images that exist", async () => {
    const { existsSync } = await import("node:fs");
    for (const p of projects) {
      for (const src of [p.cover, ...(p.gallery ?? []).map((g) => g.src)]) {
        if (src) expect(existsSync(`public${src}`), src).toBe(true);
      }
    }
  });

  it("keeps the site development-only and private details out", () => {
    const text = JSON.stringify(projects) + JSON.stringify(profile) + getAIContext();
    expect(text).not.toMatch(/78761|\+91/); // phone number
    expect(text).not.toMatch(/photograph|Loop Studio|Castlebound/i);
  });

  it("grounds the AI in the key facts", () => {
    const ctx = getAIContext();
    for (const fact of ["BLOCKLY", "Deal Canvas", "IBRA Digital Group", "40%", "280", profile.email]) {
      expect(ctx).toContain(fact);
    }
  });
});
