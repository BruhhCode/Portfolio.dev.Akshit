import { afterEach, describe, expect, it, vi } from "vitest";

// isIndexable is read at import time, so each case re-imports the module.
async function load() {
  vi.resetModules();
  return (await import("@/lib/site")).isIndexable;
}

describe("isIndexable", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is false outside production", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("SITE_INDEXABLE", "true");
    expect(await load()).toBe(false);
  });

  it("is false in production until SITE_INDEXABLE is true", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("SITE_INDEXABLE", "");
    expect(await load()).toBe(false);
  });

  it("is true in production with SITE_INDEXABLE=true", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("SITE_INDEXABLE", "true");
    expect(await load()).toBe(true);
  });
});
