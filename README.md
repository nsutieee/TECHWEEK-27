# TechWeek '27: Space Odyssey, Galactic Expedition

Website for TechWeek '27, IEEE NSUT's technology festival. Tagline: **BEYOND THE KNOWN.** Five festival days are five worlds: Origin, Nexus, Forge, Aurora and Zenith. HackNSUT: Mission Control is the 24-hour flagship hackathon; it registers on its own website.

Next.js 16 App Router, React 19, strict TypeScript, Tailwind CSS 4, Drizzle + Neon Postgres, Three.js / React Three Fiber / GSAP for the cinematic layer. Hosting: Vercel (primary), Docker (fallback).

## Status

| Phase | State |
| --- | --- |
| 0. Planning | Approved 2026-11-12 |
| 1. Foundation | Implemented, awaiting review |
| 2 onward | Not started; each phase needs explicit approval |

Start with [docs/MASTER_PLAN.md](docs/MASTER_PLAN.md) for decisions (D1 to D8), the facts register and the phase plan. AI agents follow [CLAUDE.md](CLAUDE.md).

## Development

Requires Node.js 20.9 or newer (CI uses 22). On Windows PowerShell, use `npm.cmd` if script execution is restricted.

```sh
npm install
npm run dev            # http://localhost:3000
npm run typecheck      # route typegen + tsc (hardened strict flags)
npm run lint
npm test               # unit + server (PGlite) + browser (Playwright, installed Chrome)
npm run build && npm start
```

Individual suites: `npm run test:unit`, `npm run test:server`, `npm run test:browser`. Browser tests use installed Google Chrome; without it, install Playwright Chromium and adjust `channel` in `playwright.config.ts`.

## Structure

| Path | Purpose |
| --- | --- |
| `app/` | Routes. Home (`/`, previous build until Phase 4), `/days/[day]`, `/events/[slug]`, `/schedule`, `/hacknsut`, `/register`, `/register/[slug]`, `/privacy`, `sitemap.ts`, `robots.ts`, API routes under `app/api/` |
| `app/tokens.css` | Design tokens (Tailwind 4 `@theme static`); see `DESIGN.md` and `docs/DESIGN_SYSTEM.md` |
| `app/fonts.ts` | Local fonts through `next/font/local` |
| `content/` | Typed festival content: days, planets, events, HackNSUT, festival facts. Every fact is `confirmed` with a source or `pending` |
| `components/` | UI. `layout/PageFrame`, `ui/PendingFact` (Phase 1); the previous build's components until their phases replace them |
| `lib/registration/`, `lib/server/`, `lib/db/` | Registration domain, providers (Brevo, Sheets, S3, Turnstile), Drizzle schema and client |
| `lib/site-config.ts` | Compatibility adapter derived from `content/` (removed in Phase 7) |
| `tests/unit`, `tests/server`, `tests/*.spec.ts` | Unit (content, schema, token contrast), server (PGlite), browser (Playwright + axe) |
| `docs/` | Planning set (MASTER_PLAN, CREATIVE_DIRECTION, DESIGN_SYSTEM, ARCHITECTURE, MOTION_SPECIFICATION, DEVELOPMENT_ROADMAP, ACCEPTANCE_CRITERIA) plus earlier review records |
| `legacy/` | Untouched 2023 source and verified backup. Not part of the app |
| `HackNSUT-Website-main/` | Separate HackNSUT website source (Create React App). Preserved; excluded from this app's tooling and build |

## Facts and registration

Nothing is invented. Dates, venues, events, fees, rules, the privacy contact and the HackNSUT URL are pending in `content/` and render "To be announced". Event fees are unconfirmed and no payment gateway exists, so an event can open online registration only once its fee is confirmed free, and every activation gate in `content/festival.ts` stays closed until organisers approve. `npm run check:launch` lists what is still missing, without printing secret values.

The registration backend (Zod contract, idempotent Drizzle transactions, outbox delivery to Brevo and Google Sheets, private S3 presigned uploads, Turnstile, consent-gated PostHog) is implemented and tested. Distributed rate limiting (Upstash) and Vercel Cron recovery arrive in Phase 7. Deployment, migration and provider configuration: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). API contract: [docs/REGISTRATION_API.md](docs/REGISTRATION_API.md).

## Configuration

Copy `.env.example` to `.env.local`. `NEXT_PUBLIC_SITE_URL` must be the real public HTTPS origin before a deployment build; no production domain has been chosen, and local builds fall back to localhost. Secrets are server-only and, on Vercel, stored as Sensitive environment variables per environment.

## Credits

Fonts: Barlow Condensed, DM Sans and Space Mono, locally hosted with their Open Font License files in `public/fonts/`. Planet textures: [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Event photography: TechWeek archive, with Junoon credits where present. Techfest.org is a quality reference only; no Techfest assets are reused.
