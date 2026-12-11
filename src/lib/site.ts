/** Canonical site URL; differs per environment (see docs/setup-and-staging.md). */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

/** Which hero ships on the home page. Akshit is choosing between A (typography) and B (3D blocks). */
export const HERO_VARIANT: "a" | "b" = "a";
