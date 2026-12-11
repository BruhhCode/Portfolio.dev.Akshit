/** Canonical site URL; differs per environment (see docs/setup-and-staging.md). */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

/**
 * Search engines may index the site only on a production deploy with
 * SITE_INDEXABLE=true. Leave it unset until the real domain is connected.
 * Keep in sync with the X-Robots-Tag logic in next.config.ts.
 */
export const isIndexable =
  process.env.VERCEL_ENV === "production" &&
  process.env.SITE_INDEXABLE === "true";
