# Setup & Staging

> How to scaffold, run, branch, preview, stage, and ship the portfolio on **Vercel**.
> Companion to [`architecture.md`](./architecture.md).

---

## 1. Prerequisites

| Tool | Version | Check |
|---|---|---|
| Node.js | **22 LTS or newer** (AI SDK 7 needs ≥ 22; Vercel offers 22 / 24 / 26) | `node -v` |
| Package manager | npm (default) — pnpm also fine; pick one and commit its lockfile | `npm -v` |
| Git | any recent | `git --version` |
| Vercel CLI | latest | `npm i -g vercel` |
| GitHub account | repo: `BruhhCode/Portfolio.dev.Akshit` | |

Accounts you'll need: GitHub, Vercel, (later) an email provider for the contact form.

---

## 2. Scaffold the project

From the repo root (this folder already contains `docs/`):

```bash
npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes
```

Add the runtime dependencies:

```bash
npm i motion cmdk zod gray-matter next-mdx-remote lucide-react clsx tailwind-merge class-variance-authority
npm i ai @ai-sdk/react
npm i @vercel/analytics @vercel/speed-insights @vercel/functions botid
```

Add the dev dependencies:

```bash
npm i -D prettier prettier-plugin-tailwindcss vitest @vitejs/plugin-react jsdom @testing-library/react @playwright/test @axe-core/playwright
```

Optional (3D hero, behind a flag):

```bash
npm i three @react-three/fiber @react-three/drei
```

> After scaffolding, read the version-matched docs in `node_modules/next/dist/docs/` and `node_modules/ai/docs/` before writing framework code — APIs move quickly.

### `package.json` scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "format": "prettier --write .",
    "test": "vitest run",
    "test:e2e": "playwright test --trace off",
    "content:check": "tsx scripts/validate-content.ts",
    "verify": "npm run lint && npm run typecheck && npm run test && npm run build"
  }
}
```

`npm run verify` is the single command that must pass before any merge.

---

## 3. Environment variables

Create `.env.example` (committed) and `.env.local` (git-ignored):

```bash
# --- AI (Ask Akshit) ---
CHAT_MODEL="provider/model"          # plain AI Gateway model string
AI_GATEWAY_API_KEY=""                # local dev only; on Vercel use OIDC (vercel env pull)

# --- GitHub shipping feed ---
GITHUB_TOKEN=""                      # fine-grained, read-only, public repos
GITHUB_FEED_REPOS="BruhhCode/Portfolio.dev.Akshit"

# --- Contact form ---
RESEND_API_KEY=""
CONTACT_TO_EMAIL=""

# --- Site ---
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NEXT_PUBLIC_ENABLE_3D="false"
```

Rules:

- **Never commit secrets.** `.env*` (except `.env.example`) is in `.gitignore`.
- Anything without `NEXT_PUBLIC_` stays server-side.
- `src/lib/env.ts` validates variables with Zod at startup so a missing key fails loudly, not at 2 a.m. in production.
- After linking to Vercel, pull shared values instead of copy-pasting: `vercel env pull .env.local`.

### Environment matrix

| Variable | Development (local) | Preview (PR branches) | Staging | Production |
|---|---|---|---|---|
| `CHAT_MODEL` | cheap/fast model | cheap/fast model | production model | production model |
| `AI_GATEWAY_API_KEY` | local key | OIDC (no key) | OIDC | OIDC |
| `GITHUB_TOKEN` | personal read-only | shared read-only | shared read-only | shared read-only |
| `RESEND_API_KEY` | test/sandbox key | test/sandbox key | **sandbox → your inbox** | live key |
| `CONTACT_TO_EMAIL` | your inbox | your inbox | your inbox | final inbox |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | auto (`VERCEL_URL`) | `https://staging.<domain>` | `https://<domain>` |
| `NEXT_PUBLIC_ENABLE_3D` | `true` | `true` | `true` | flag-controlled |

Set them with the CLI (one command per variable and environment) or in **Vercel → Project → Settings → Environment Variables**:

```bash
vercel env add CHAT_MODEL production
```

---

## 4. Run locally

```bash
npm install
cp .env.example .env.local     # then fill values
npm run dev                     # http://localhost:3000
```

Quality gates while developing:

```bash
npm run verify                  # lint + types + unit tests + production build
npm run test:e2e                # Playwright smoke + a11y checks against a running server
```

---

## 5. Git & branching workflow

```
main        ← production (protected, deploys to Production)
staging     ← pre-production integration (deploys to the Staging URL)
feat/*      ← feature work   → Preview deployment per push
fix/*       ← bug fixes      → Preview deployment per push
content/*   ← copy/project updates → Preview deployment per push
```

**Flow**

1. Branch from `staging`: `git switch -c feat/command-palette staging`
2. Commit small, conventional messages (`feat:`, `fix:`, `docs:`, `chore:`, `perf:`).
3. Push → Vercel builds a **Preview** URL and comments it on the PR.
4. PR into `staging` → CI must be green → squash-merge.
5. Verify on the Staging URL (checklist in §8).
6. PR `staging` → `main` → merge = **Production deploy**.

Branch protection on `main` and `staging`: require PR, require passing checks, no force-push.

> Note: this repo's automation works on branch `claude/happy-curie-mgmrhp`. Treat it like any `feat/*` branch and merge via PR.

---

## 6. Connect to Vercel

```bash
vercel login
vercel link                      # link this folder to a new/existing project
vercel git connect               # connect the GitHub repo (or do it in the dashboard)
vercel env pull .env.local       # sync variables after adding them
```

Project settings (Dashboard → Settings):

| Setting | Value |
|---|---|
| Framework Preset | Next.js |
| Node.js Version | 22.x or newer |
| Production Branch | `main` |
| Build Command | `npm run build` (default) |
| Output | default |
| Deployment Protection | **Standard Protection** on (previews private to your team) |
| Analytics / Speed Insights | Enable both |
| AI Gateway | Enable; set a **monthly budget cap**; configure model fallbacks |
| Firewall | Add rate-limit rule for `POST /api/chat` and Server Action contact route; enable BotID |

Optional config as code — `vercel.ts` (or `vercel.json`) for headers/redirects:

```ts
// vercel.ts
import { type VercelConfig } from '@vercel/config/v1';

export const config: VercelConfig = {
  framework: 'nextjs',
  buildCommand: 'npm run build',
  // security headers, redirects (e.g. /resume -> /resume.pdf) go here
};
```

---

## 7. Staging strategy

You get three tiers of "not production". Pick based on your Vercel plan.

| Tier | URL | Purpose | Trigger |
|---|---|---|---|
| **Preview** | unique per commit/PR | Review a single change | Any push to a non-production branch |
| **Staging** | stable `staging.<domain>` | Full pre-release rehearsal with production-like config | Merge to `staging` |
| **Production** | `<domain>` | Public site | Merge to `main` |

### Option A — Custom Environment *(Pro plan and above)*

1. Dashboard → Settings → **Environments** → *Create Environment* → name `staging`, branch tracking = `staging`.
2. Give it its own variables (see matrix above) and attach the domain `staging.<domain>`.
3. Pushes to `staging` deploy there automatically with staging-only values.

### Option B — Stable branch alias *(works on Hobby)*

1. Use the `staging` branch; Vercel auto-generates a stable branch URL (`<project>-git-staging-<team>.vercel.app`).
2. Assign `staging.<domain>` to the `staging` branch in Settings → Domains (branch-specific domain).
3. Variables: set the *Preview* environment values to the staging-safe versions, optionally scoped to the `staging` branch.

### Keep staging safe

- Indexing is off by default: every page sends `X-Robots-Tag: noindex, nofollow` plus a `noindex` robots meta tag unless the deploy is production **and** `SITE_INDEXABLE=true`. `robots.txt` keeps crawling allowed so search engines can see the noindex. The logic lives in `src/lib/site.ts` (`isIndexable`) and is mirrored in `next.config.ts`.
- Contact form on staging **must** use the sandbox email key.
- Chat on staging uses the same guardrails as production; keep Deployment Protection on so only you can open it.

---

## 8. Release & staging checklist

Run on the **Staging URL** before promoting to `main`:

**Functionality**
- [ ] All routes load: `/`, `/work`, each `/work/[slug]`, `/about`, `/lab`, `/contact`, `/how-this-site-is-built`
- [ ] ⌘K opens, searches, navigates; works with keyboard only
- [ ] Ask Akshit streams a reply; refuses an off-topic prompt; shows friendly error when rate-limited
- [ ] Contact form: validation errors, success path, email arrives in sandbox inbox
- [ ] Shipping feed renders (or hides cleanly when GitHub is unreachable)
- [ ] Theme toggle persists, no flash of wrong theme on reload
- [ ] 404 and error pages render correctly

**Quality**
- [ ] Lighthouse mobile: Perf ≥ 95 · A11y 100 · BP ≥ 95 · SEO 100
- [ ] Core Web Vitals in Speed Insights are "Good"
- [ ] `npm run test:e2e` green (incl. axe a11y checks)
- [ ] Tested on: iPhone Safari, Android Chrome, desktop Chrome / Firefox / Safari
- [ ] `prefers-reduced-motion` verified
- [ ] Zero console errors/warnings

**Content & SEO**
- [ ] Every project has cover, metrics, honest `aiNotes`, valid links
- [ ] OG images render for home + each project (check with a social card validator)
- [ ] `sitemap.xml` and `robots.txt` correct for the environment
- [ ] No placeholder/lorem text; résumé PDF current

**Safety**
- [ ] No secrets in repo or client bundle (`git grep -nE "sk-|ghp_|AIza"` returns nothing)
- [ ] Security headers present (check response headers)
- [ ] AI Gateway budget cap + Firewall rate limits active
- [ ] Staging is `noindex`

---

## 9. Promote to production

```bash
git switch main && git pull
git merge --no-ff staging        # or merge via PR on GitHub
git push origin main             # triggers Production deployment
```

Then:

1. Watch the deployment in the dashboard (or `vercel ls`, `vercel logs <url>`).
2. Smoke-test the production URL (home, one case study, chat, contact).
3. Confirm Web Analytics is receiving events.
4. Tag the release: `git tag v1.0.0 && git push --tags`.

### Domains & DNS

1. Buy/choose domain → Vercel → Settings → Domains → *Add*.
2. Apex `<domain>` → Production; `www` → redirect to apex (or reverse, pick one canonical).
3. `staging.<domain>` → Staging (see §7).
4. Verify HTTPS is auto-issued; set `NEXT_PUBLIC_SITE_URL` to the canonical URL and `SITE_INDEXABLE=true` (Production only), then redeploy. This turns search indexing on.

---

## 10. Rollback & incident response

| Situation | Action |
|---|---|
| Bad deploy, site broken | Dashboard → Deployments → previous good deployment → **Promote to Production** (instant rollback, no rebuild) |
| Bad content only | Revert the commit on `main`, push |
| AI chat misbehaving / cost spike | Set `CHAT_MODEL` to a cheaper model or add env flag to disable chat UI, redeploy; tighten Firewall rule |
| Secret leaked | Rotate at the provider immediately → update Vercel env → redeploy → audit logs |
| GitHub feed failing | Feed auto-hides; check token expiry / rate limit |

Observability: Vercel **Runtime Logs** for `/api/chat` and Server Actions; Speed Insights for vitals regressions; optionally add a custom metric for chat latency/outcome.

---

## 11. CI (checks on every PR)

Minimum required checks (via GitHub Actions or Vercel CI):

1. `npm ci`
2. `npm run lint`
3. `npm run typecheck`
4. `npm run test`
5. `npm run content:check` (Zod validation of all MDX/data)
6. `npm run build`
7. Playwright smoke + axe against the Preview URL (optional but recommended)

Minimal GitHub Actions example:

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main, staging]
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test
      - run: npm run build
        env:
          NEXT_PUBLIC_SITE_URL: http://localhost:3000
```

Also enable Dependabot (weekly) for npm and GitHub Actions.

---

## 12. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Build fails on Vercel, passes locally | Node version mismatch or missing env var | Match Node version in project settings; check `env.ts` error in build log |
| `/api/chat` 401/403 from gateway | Missing key locally / OIDC not set up | Local: set `AI_GATEWAY_API_KEY`; Vercel: `vercel env pull` and redeploy |
| Chat works locally, not on Preview | Env var scoped to wrong environment | Add var to *Preview* scope |
| Staging indexed by Google | Missing `noindex` | Add header + `robots` rule; request removal |
| Feed always empty | Token scope or repo name typo | Verify `GITHUB_FEED_REPOS`, token read access |
| Layout shift on images | Missing width/height or aspect ratio | Use `next/image` with dimensions |
| Theme flashes on load | Theme set after hydration | Inline theme script in `<head>` before paint |

---

## 13. First-week execution plan

| Day | Deliverable |
|---|---|
| 1 | Scaffold, repo conventions, `verify` script, Vercel project linked, first Preview live |
| 2 | Design tokens + layout shell (nav, footer, theme), fonts |
| 3 | Content pipeline (Zod + MDX), 2 real projects, Work index + case-study template |
| 4 | Home page sections 1–3, hero motion, OG images |
| 5 | About + Contact (working email), SEO, analytics |
| 6 | ⌘K palette + Ask Akshit (with guardrails, limits) |
| 7 | Staging environment, checklist pass, perf/a11y fixes, promote to production |
