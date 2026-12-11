# Profile & Content Source of Truth

> Extracted from Akshit's résumé (Dec 2026). This is the factual base for `content/profile.ts`, `content/projects/*.mdx`, `content/skills.ts`, `content/timeline.ts`, and the **Ask Akshit** AI context.
> Rule: nothing goes on the site that isn't in this file or explicitly added by Akshit.

---

## 1. Identity

| Field | Value | Public on site? |
|---|---|---|
| Name | Akshit Sharma | ✅ |
| Role headline | AI Engineer · Full-stack developer | ✅ |
| Location | Greater Delhi Area, India | ✅ (city-level only) |
| Email | akshits055@gmail.com | ✅ via copy button + contact form (avoid plain-text scraping) |
| Phone | +91 78761 56503 | ❌ **Do not publish.** Keep on the PDF résumé only if you choose |
| GitHub | `akshits055` (existing site: akshits055.github.io/portfolio) | ✅ |
| Languages | English, Hindi, Punjabi | ✅ |
| Education | B.Tech CSE (Data Science), DIT University, Dehradun, 2022–2026 | ✅ |

**Summary (résumé wording, to be tightened for the site):**
AI Engineer specializing in AI product development and business-process automation; implements ML models and SQL-based data modeling to turn raw client data into insights; builds full-stack AI solutions and automates manual data-processing workflows.

---

## 2. Experience → `timeline.ts`

### Software Engineer | AI Product Development — IBRA Digital Group
*January 2026 – Present*
- Architects AI-powered applications and scalable automation workflows using ML and NLP for manual data-processing tasks.
- Builds full-stack platforms on **PostgreSQL + Supabase** with data modeling, **Row Level Security**, and iterative performance tuning.
- Integrates **OpenAI and Claude APIs** for content generation and predictive data processing; builds **n8n and Make** workflows that cut operational overhead by **40%**.
- Scopes client requirements and turns raw data into predictive insights and technical plans for production releases.

### Creative & Digital Marketing — Loop Studio India Pvt. Ltd.
*August 2025 – July 2026*
- Produced commercial photography and digital content; used predictive analytics to tune brand campaigns and short-form social content.
- Supported creative ideation and visual branding; delivered client proposals combining data-driven insights and campaign planning.
- Built short-form content generation pipelines and managed brand partnerships.
- Automated visual-asset delivery workflows, cutting commercial-edit turnaround by **25%**.

### Education — B.Tech CSE (Data Science), DIT University, Dehradun
*2022 – 2026*

---

## 3. Projects → `content/projects/*.mdx`

| Project | Status (to confirm) | Stack | Notes for case study |
|---|---|---|---|
| **Deal Canvas** | Built | React, TanStack Start, TypeScript, Supabase, PostgreSQL, Node.js, Tailwind CSS | Aggregates product listings, offers, and coupons from multiple retailers; discovery, category browsing, brand exploration. **Best flagship candidate** — full-stack with real data modeling. |
| **Castlebound** | In development | (game stack — confirm) | Mobile-oriented 2.5D medieval runner; protagonist Solen, the Gatekeeper's Apprentice; run/jump/double-jump/slide/obstacles/coins. Shows range beyond web. |
| **Client landing pages** — Walk In Wood (restaurant), Odhani Ethnics (women's ethnic wear) | Delivered | React, JavaScript, HTML, CSS | Real client work, brand-focused layouts. Need live links + screenshots. |
| **Personal portfolio (v1)** | Live | React, JS, HTML, CSS | Existing site; this build is v2. Could appear as "how it evolved". |
| **Automation workflows (IBRA)** | Production | n8n, Make, OpenAI, Claude APIs | Likely under NDA — present as anonymized case study ("40% less operational overhead"). Confirm what can be shown. |

---

## 4. Skills → `skills.ts`

| Group | Skills |
|---|---|
| **AI / ML** | Python, Machine Learning, TensorFlow, PyTorch, NLP, OpenAI API, Claude API, LLM integration, Prompt Engineering, AI assistants |
| **Data** | SQL, PostgreSQL, Supabase, MongoDB, MySQL, data modeling, predictive analytics, data analysis |
| **Automation & DevOps** | n8n, Make, process automation, Docker, Kubernetes, CI/CD, cloud computing, Git, GitHub, Vercel |
| **Software** | React, Next.js, Node.js, TypeScript, JavaScript, REST APIs, HTML, CSS, Tailwind CSS |
| **Creative** | Commercial photography, visual branding, short-form content, campaign planning |

*Proficiency levels and "how I use it" lines still needed from Akshit (see §7).*

---

## 5. Brand angle that falls out of the résumé

Most developer portfolios are code-only. Akshit's real differentiator is the combination:

> **AI engineer who builds the product, automates the workflow, and also has the eye to make it look right** — backed by commercial photography/branding experience.

Implications for the design docs:

1. **Hero copy** direction: *"AI engineer. I build products, automate the busywork, and make it look good."* (replaces the generic placeholder).
2. **Add a "Creative" strand** to Work/Lab: a photography/visual gallery section (curated, fast, lightbox). Fits the editorial-serif "human" side of the design language.
3. **Automation showcase:** an interactive "workflow diagram" demo (n8n/Make-style node graph) in Lab, showing how an automation saves 40% overhead — proves the headline skill visually.
4. **Ask Akshit** should know about both engineering *and* creative work, and be able to answer "Do you do automation for businesses?" with the real numbers above.
5. **Audience fit:** startups/agencies needing AI automation + full-stack + brand sensibility; also graduate AI/full-stack roles.

---

## 6. Resume inconsistencies to resolve before publishing

These are not accusations — just things a sharp recruiter would notice. Please confirm so the site is airtight:

| # | Issue | Suggested fix |
|---|---|---|
| 1 | Summary says "**2+ years** of experience", but listed roles span Aug 2025 → present (~1.3 years). | Say "AI engineer since 2025" or count internships/freelance/client work separately if they pre-date Aug 2025. |
| 2 | Education line says "Jan 2022 – **Present**", but you described 2022–2026 as completed. | Update to "2022 – 2026" (or "Graduated 2026"). |
| 3 | Loop Studio ends "July 2026", IBRA starts "Jan 2026" — they overlap (Jan–Jul 2026). | Fine if concurrent; label as "part-time/concurrent" if so. |
| 4 | Listed "Kubernetes", "TensorFlow", "PyTorch" with no project evidence. | Either add a project that uses them, or mark proficiency honestly ("familiar"). The site's Skills section will show levels. |
| 5 | The 40% / 25% metrics have no baseline. | Add one line each: *what* was measured (e.g., "ops hours/week on X"). Ask Akshit will be asked about them. |
| 6 | Phone number and personal email are on the résumé PDF. | Use a clean `resume-public.pdf` with email only (or just the site contact form). |

---

## 7. Still needed from Akshit

1. **Live URLs + 2–3 screenshots** for Deal Canvas, Walk In Wood, Odhani Ethnics, and the current portfolio.
2. **Castlebound:** engine/stack (Unity? Godot? web?), a screenshot or short clip.
3. **Allowed-to-share details** for IBRA automation work (anonymized description is fine).
4. **Human ⟷ AI split** estimate per project (the signature feature) — rough percentages are fine; we can refine together.
5. **Photography:** 8–12 best images (for a Creative gallery) — or confirm we skip it for v1.
6. **LinkedIn / X / Instagram** URLs you want public.
7. **Availability:** full-time role, freelance, or both? Preferred roles/locations?
8. **Domain** preference (e.g., `akshitsharma.dev`) and a photo for the About page.
9. **Skill levels:** mark each skill *Expert / Strong / Working / Learning* so the matrix is honest.
10. **Hero choice:** typography-led (recommended) or 3D.

---

## 8. Ask Akshit — seed facts (grounding context draft)

> Use only the facts in this file. If asked something not covered, say you don't know and point to the contact form.

- Akshit Sharma is an AI engineer and full-stack developer based in the Greater Delhi Area, India.
- He graduated with a B.Tech in Computer Science & Engineering (Data Science) from DIT University, Dehradun (2022–2026).
- Since January 2026 he works as a Software Engineer in AI Product Development at IBRA Digital Group: AI apps, Supabase/PostgreSQL platforms with Row Level Security, OpenAI/Claude integrations, and n8n/Make automations that reduced operational overhead by 40%.
- From August 2025 to July 2026 he worked in creative & digital marketing at Loop Studio India: commercial photography, content pipelines, and automation that cut edit turnaround by 25%.
- Projects: Deal Canvas (retail deals aggregator), Castlebound (2.5D mobile runner in development), client landing pages for Walk In Wood and Odhani Ethnics, and his personal portfolio.
- Stack: Next.js, React, TypeScript, Tailwind, Node.js, Supabase/PostgreSQL, Python, OpenAI & Claude APIs, n8n, Make, deployed on Vercel.
- Languages: English, Hindi, Punjabi.

---

## 9. Photos (saved in `public/images/profile/`)

| File | What it is | Use it for | Avoid |
|---|---|---|---|
| `brand-orange-polo.webp` | Dark bg, orange circle, black zip polo, smiling | **About page portrait**, ⌘K/chat avatar crop, default OG image | — |
| `brand-orange-blazer.webp` | Same style, blazer + turtleneck | **Contact page**, case-study author byline, OG variant | Using both orange shots on the same page |
| `mono-portrait.webp` | Moody B&W, glasses, side-lit (4:5) | **Home hero** (right side, bleeding into the dark bg) or Creative gallery opener | Light theme (it only works on dark) |
| `mono-square.jpg` | B&W square, glasses | Social avatar, favicon/app-icon crop, 404 page | Large hero use — resolution is lower (706 px) |
| `office-formal.webp` | Smiling, suit, office background | LinkedIn / résumé PDF / recruiter-facing PDF only | The site itself — the generic office backdrop clashes with the dark editorial look |

**Brand consequence:** the orange circle, small orange square, and `///` slashes in the first two photos are already a visual identity. The design system now uses **orange as the accent** (was green) so the photos and UI look like one system.

**Technical to-do:** convert/resize with `next/image` (AVIF/WebP, ≤ 1200 px, `priority` only on the hero image); add descriptive `alt` text; keep originals out of `public/` if larger than 300 KB.
