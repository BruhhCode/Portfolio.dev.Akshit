import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : /\.tsx$/.test(n) ? [p] : [];
  });
}

describe("external links", () => {
  it("every new-tab link has rel noopener noreferrer", () => {
    const bad: string[] = [];
    for (const f of files(join(__dirname, "../../src"))) {
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
        if (!m[0].includes('rel="noopener noreferrer"')) bad.push(`${f}: ${m[0].slice(0, 60)}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
