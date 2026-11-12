# TechWeek '27: Master Plan

Status: Phase 0 approved (2026-11-12). Decisions D1 to D8 recorded in §7. Phase 1 (Foundation) in progress.
Date: 2026-11-12
Owner: principal architect / creative director (AI), approved by the project lead.

This is the entry point to the planning set. Read it first, then the document for your task.

| Document | Answers |
| --- | --- |
| [CLAUDE.md](../CLAUDE.md) | How an AI agent must work in this repo (rules, commands, gates) |
| [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md) | What the experience is, the five worlds, voice and imagery |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Tokens, type, layout, components and their states |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Routes, content model, 3D engine, registration, data, security, TypeScript standards |
| [MOTION_SPECIFICATION.md](MOTION_SPECIFICATION.md) | Every animation: purpose, driver, timing, tiers, reduced motion |
| [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) | Phases, dependencies, critical path, organiser inputs |
| [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md) | Definition of done, budgets, test, a11y, security and release gates |

---

## 1. Product in one paragraph

TechWeek '27 is IEEE NSUT's university technology festival, presented as a Space Odyssey: **Galactic Expedition** under the tagline **BEYOND THE KNOWN.** Visitors arrive at a massive purple planet, travel through a five-world star system (one world per festival day), choose an event, and register for it. HackNSUT: Mission Control, a 24-hour hackathon, is the flagship event. On desktop it is a cinematic, scroll-driven WebGL journey. On mobile it is a fast, still-image version of the same story, with the same content and the same registration flow.

## 2. Approved decisions (locked)

These are not open for reinterpretation. Changing any of them requires the project lead's written approval.

1. Planet Arrival hero: a massive, realistic purple planet and a small spacecraft.
2. Cinematic, scroll-driven galaxy exploration with direct day navigation.
3. Five festival days, represented by five distinct planets.
4. Working planet names: **Origin, Nexus, Forge, Aurora, Zenith** (Day 1 to Day 5, in that order).
5. Event-first registration: a visitor picks an event, then registers for that event. This applies to TechWeek's own events, through the existing backend, once each event's rules and activation are approved.
6. HackNSUT: Mission Control, a 24-hour hackathon. **Registration happens on a separate HackNSUT website** (D1). This site carries an informational `/hacknsut` page and links out once the real URL is confirmed.
7. Desktop is cinematic; mobile stays fast and accessible.
8. Visual direction: hybrid cinematic realism plus stylized futuristic UI.
9. Palette: deep navy, purple, solar gold.
10. Mandatory stack and creative libraries as listed in [ARCHITECTURE.md §1](ARCHITECTURE.md#1-stack).

Carried over from the existing project brief (PRODUCT.md) and treated as locked:

- The original TechWeek logo (white/cyan mark) and supplied photographs are preserved unaltered.
- Unconfirmed facts are never presented as established (see §6).

## 3. Current state audit

### 3.1 What exists

| Area | State | Evidence |
| --- | --- | --- |
| Framework | Next.js 16.4.6, React 19.3.1, TypeScript 6 (strict) + TS 7 native preview, Tailwind 4.3.5, ESLint 9 flat config | `package.json`, `node_modules/*/package.json` |
| Front end | Single-page "Galactic Expedition" concept: painted hero (`public/artwork/galactic-expedition.png`), 3 concept destinations (Ignition, Nova, Apogee), saved flight plan, HackNSUT feature with 24h simulator, archive gallery, FAQ | `components/Expedition.tsx`, `app/globals.css` |
| Tokens | Navy/purple/gold CSS custom properties, Barlow Condensed / DM Sans / Space Mono (local, OFL) | `app/tokens.css`, `app/fonts.css`, `public/fonts/` |
| Registration API | `POST /api/v1/registrations`, upload sign + complete, internal delivery worker, health | `app/api/**` |
| Registration domain | Zod contract, idempotency keys, request hashing, HMAC upload capability, conflict handling | `lib/registration/*` |
| Database | Drizzle schema: `registrations`, `delivery_jobs` (outbox), `registration_uploads`; one migration | `lib/db/schema.ts`, `drizzle/` |
| Providers | Brevo HTTP, Google Sheets (deterministic row), S3 presigned POST, Turnstile | `lib/server/providers/*` |
| Rate limiting | **In-memory only** (per instance) | `lib/server/rate-limit.ts` |
| Analytics | PostHog, loaded only after consent | `components/AnalyticsConsent.tsx` |
| Facts | All event facts empty; registration closed by gate | `lib/site-config.ts`, `lib/server/config.ts` |
| Tests | 20 server tests (node:test + PGlite), 26 Playwright tests incl. axe | `tests/` |
| Delivery | Dockerfile (standalone), CI workflow, deployment runbook | `Dockerfile`, `.github/workflows/verify.yml`, `docs/DEPLOYMENT.md` |
| Creative libraries | **Not installed**: three, @react-three/fiber, @react-three/drei, gsap, @gsap/react, motion | `node_modules` check |
| Legacy | 2023 site source, verified backup | `legacy/` |

### 3.2 Reuse, rebuild, retire

| Item | Decision | Reason |
| --- | --- | --- |
| Registration contract, service, store, outbox, providers | **Reuse and extend** | Tested, idempotent, and secure by design. Extend for the event catalog and per-event questions. No team registration (D1). |
| API routes | **Reuse**, remove `runtime` exports if Cache Components is adopted | Next 16 Cache Components rejects the `runtime` segment config |
| `lib/server/rate-limit.ts` | **Replace** with a distributed limiter behind the same call site; keep in-memory as degraded fallback | The brief requires distributed rate limiting |
| `lib/db/client.ts` | **Keep** node-postgres; point at the Neon pooled endpoint | Interactive transactions already work; minimal change |
| `lib/site-config.ts` | **Migrate** into the typed `content/` model with `Fact<T>` | Five days and an event catalog need structure |
| Tokens and fonts | **Keep and extend** (scales, semantic layer, Tailwind `@theme`) | Approved palette already encoded; fonts are licensed and local |
| Logo, favicons, archive photos, credits | **Preserve** | Brand commitment |
| `components/Expedition.tsx` and the three concept destinations | **Retire** in Phase 5 | Superseded by five planets |
| Painted hero artwork | **Retire from the hero**; keep the file | Superseded by Planet Arrival. The file remains in `public/`. |
| 24h simulator | **Replace** with a truthful Mission Control clock (see CREATIVE_DIRECTION §6) | Same intent, new world |
| `DESIGN.md`, `PRODUCT.md`, `README.md` | **Rewrite in Phase 1** (not touched in Phase 0) | Impeccable rule: a redesign replaces the incumbent DESIGN.md rather than polishing it |
| Older docs in `docs/` | **Keep** as historical record | They describe the previous build and its verification |
| `legacy/` | **Never modify** | Verified archive |
| `HackNSUT-Website-main/` (added 2026-11-12 after Phase 0) | **Preserve, never modify, exclude from this app's lint, typecheck and build** | An older Create React App HackNSUT site (React 17, JavaScript). HackNSUT registration is a separate website (D1); this folder is not part of the TechWeek application. |

## 4. Skill discovery results

Search covered `~/.claude/skills/` and the installed plugins (`ecc` 2.2.3, `hallmark`, `impeccable`, `taste-skill`, `claude-plugins-official/frontend-design`). Every SKILL.md below was read in full or by section before this plan was written.

### 4.1 Prioritized skills

| Requested | Found as | Location | Role in this project |
| --- | --- | --- | --- |
| emil-design-eng | `emil-design-eng` | `~/.claude/skills/emil-design-eng` | **Interaction quality.** The animation decision framework (frequency, purpose, easing, duration), press feedback, interruptibility, hover gating, and the Before/After/Why review table |
| hallmark | `hallmark:hallmark` v2.0.0 | `plugins/synced/.../hallmark` | **Art direction floor.** 16 non-waivable rules (tokens only, no `transition: all`, focus-visible, reduced-motion, no invented proof, hero fits 1280x800, capped container). Runs as `/hallmark redesign` or `audit` only when named. |
| impeccable | `impeccable:impeccable` v4.5.2 | `plugins/synced/.../impeccable` | **Visual refinement.** `shape`, `critique`, `polish`, `audit`, `harden`, `document`. Its redesign rule (replace DESIGN.md, do not split the difference) governs Phase 1. |
| design-taste-frontend | `taste-skill:taste-skill` (name `design-taste-frontend`) | `plugins/synced/.../taste-skill` | **Anti-slop art direction.** Design read, three dials, AI-tell bans (eyebrows, em dashes, fake UI, decorative dots), redesign protocol |
| frontend-design-direction | `ecc:frontend-design-direction` | `plugins/cache/ecc/ecc/2.2.3/skills` | **Evidence contract.** Six content states (loading, empty, error, partial, success, permission) and the rendered finish gate |
| frontend-design | `frontend-design:frontend-design` | `plugins/marketplaces/claude-plugins-official` | **Design plan discipline.** Token plan, then review against the brief, then build; spend boldness in one place |
| ecc-guide | `ecc:ecc-guide` | ECC | Navigation of ECC skills, agents and commands (meta) |
| ecc-conventions | Present on disk only (`ecc/.agents/skills/ecc-conventions`) and **not invocable** as a skill | ECC | **Not applicable.** It documents the ECC repository's own JavaScript conventions (camelCase files, relative imports). This project follows ARCHITECTURE §13. |
| typescript-patterns | `ecc:typescript-patterns` | ECC | **TypeScript standards** (strict flags, `unknown` over `any`, discriminated unions, brands, validate at boundary, `satisfies`) |
| coding-standards | `ecc:coding-standards` | ECC | **General code quality** (KISS/YAGNI, immutability, early returns, named constants, AAA tests) |
| animation-performance | `animation-performance` | `~/.claude/skills/animation-performance` | **Frame budget.** Composite-only properties, main-thread awareness, no per-frame React state, inherited CSS variable trap, `will-change` last |
| accessibility | `ecc:accessibility` | ECC | **WCAG 2.2 AA** mapping: target size, focus appearance, modal focus, live regions |
| browser-qa | `ecc:browser-qa` | ECC | **Verification.** Smoke, interaction, visual regression at 3 breakpoints, axe, SHIP / DO NOT SHIP verdict, read-only by default |

All 13 requested names resolve to installed files. Twelve are usable skills; `ecc-conventions` exists but does not apply here.

### 4.2 Other installed skills this project will use

| Skill | When |
| --- | --- |
| `animate`, `review-animations`, `improve-animations`, `find-animation-opportunities`, `remove-animations` (Emil family) | Building and reviewing every motion item in MOTION_SPECIFICATION |
| `mobile-native` | Mobile tier: 100svh, safe areas, tap highlight, input zoom |
| `apple-design` | Material/depth and spring reasoning for HUD panels |
| `break-ui` | Worst-case content (long event names, Hindi/Devanagari names, empty days) |
| `ecc:frontend-a11y`, `design:accessibility-review` | Component-level accessibility |
| `ecc:nextjs-turbopack`, `ecc:react-patterns`, `ecc:react-performance` | Next 16 / React 19 specifics |
| `ecc:postgres-patterns`, `ecc:database-migrations` | Schema v2 and migration safety |
| `ecc:security-review`, `agent-skills:security-and-hardening` | Registration, uploads, CSP |
| `ecc:e2e-testing`, `agent-skills:webperf` | Playwright suites, Core Web Vitals |
| `superpowers:verification-before-completion`, `superpowers:test-driven-development` | Every phase gate |
| `figma:figma-shaders` (optional) | Only if a Figma-authored shader reference is supplied |

Agents available for review gates: `ecc:typescript-reviewer`, `ecc:react-reviewer`, `ecc:security-reviewer`, `ecc:database-reviewer`, `ecc:a11y-architect`, `agent-skills:web-performance-auditor`, `impeccable:impeccable-finish-reviewer`. Agents run only at the gates named in the roadmap.

### 4.3 Where the skills disagree, and the ruling

| Conflict | Ruling | Why |
| --- | --- | --- |
| Taste "LILA rule" discourages purple | Override: purple is the brand | Taste allows it when the brief names purple; execute with one consistent palette and no AI-gradient glow |
| Taste says dark and light modes are mandatory | **Dark only** | The brief pins deep navy space; Taste permits brand-mandated single mode. Contrast is verified for the one mode. |
| Hallmark and frontend-design ban eyebrows, tracked caps and mono labels; brief asks for "stylized futuristic UI" | **Truthful telemetry rule** (DESIGN_SYSTEM §6): instrument-style UI is allowed only where it shows real data (day index, station, real countdown, registration state). Mono for numerals only, sentence case, untracked. No fake coordinates or status strings. | Keeps the futuristic voice without the generated-site tells the previous build already removed |
| Approved tagline is uppercase "BEYOND THE KNOWN." | Allowed as a **display** treatment (not a label) | The approved decision outranks the label rule; it remains the only uppercase display line besides the wordmark |
| Emil: UI motion under 300ms; brief: cinematic | Two motion classes: **UI feedback** follows Emil strictly; **cinematic** motion is scroll-scrubbed, so the user controls its duration | See MOTION_SPECIFICATION §2 |
| Taste: never mix GSAP/Three with Motion in one tree | Adopted. Motion is not installed in v1. | No current need passes the "only when justified" bar |
| Taste bans em dashes in UI | Adopted for all visitor-facing copy | Hyphens, commas, colons instead |
| frontend-design: numbered markers only for real sequences | Days 1 to 5 are a real sequence, so day numbers are allowed. Nothing else is numbered. | Sections are not numbered |
| Hallmark: "never on an existing design unless named" | The user named Hallmark. Its Floor applies to all new UI; full `/hallmark redesign` runs are optional in Phase 2. | User instruction |

## 5. Key architecture decisions

Each decision is recorded with its rationale in ARCHITECTURE.md. In summary:

| # | Decision | Rationale |
| --- | --- | --- |
| A1 | **Server-rendered stills are always the LCP.** WebGL is a progressive upgrade that fades in over a matching still. | LCP never waits on a 3D bundle; mobile and no-WebGL users get the same composition |
| A2 | **Three capability tiers** (static, lite, full), detected client-side, with WebGL only in full | "Mobile fast" is enforced structurally, not by tuning |
| A3 | **One persistent R3F canvas** on the home route; GSAP ScrollTrigger owns scroll; R3F reads a mutable progress store in `useFrame` | No per-frame React renders; one GL context |
| A4 | **Stills are rendered from the same R3F scenes** (dev-only render route) | Desktop and mobile show the same worlds; one art source |
| A5 | **WebGL2 renderer** for v1; WebGPU deferred | Broadest support and full Drei compatibility |
| A6 | **Typed content model with `Fact<T>`** (confirmed or pending) | The compiler forces every UI to handle unknown dates, venues and rules |
| A7 | **Event catalog lives in versioned TypeScript content**; the database stores registrations only | Reviewable in PRs; no admin UI needed (YAGNI). Organisers work in the Google Sheet. |
| A8 | **Registration is driven by each event's `RegistrationPolicy`** (a discriminated union). v1 supports `individual` only; HackNSUT is `external` (D1). | One endpoint, idempotency and outbox; no team schema |
| A9 | **Distributed rate limit via Upstash Redis** (sliding window), degrading to the in-memory limiter | Works on Vercel functions; never puts abuse load on Postgres |
| A10 | **Outbox delivery triggered immediately with `after()`**, plus Vercel Cron recovery for retries | Fast confirmation emails without losing at-least-once delivery |
| A11 | **Native scrolling, no smooth-scroll hijack, no snap by default** | Accessibility and trackpad and keyboard fidelity; direct navigation comes from the day rail |
| A12 | **Dark-only theme, square shape system**, existing fonts retained (pending D4) | Continuity with the approved identity |

## 6. Facts policy and register

Nothing below may be invented. Each is modelled as `Fact<T>` and renders "To be announced" until an organiser confirms it in content, along with a recorded source.

| Fact | Status |
| --- | --- |
| Festival dates (each of the 5 days) | Pending |
| Venue(s) | Pending |
| Event list per day, titles, descriptions | Pending (planet worlds are creative, not programme) |
| Speakers, judges, mentors | Pending |
| Sponsors, partners | Pending (2023 sponsors must not be carried forward) |
| Registration rules per event (eligibility, deadlines, fees, capacity, team size, required fields, uploads) | Pending |
| HackNSUT: date, start time, tracks, prizes, team size, eligibility | Pending (only "24-hour hackathon" is confirmed) |
| HackNSUT external registration URL | Pending. No domain or placeholder link may be shown. |
| Event fees (free or paid, amounts) | Pending. Events are not assumed free. No pricing is displayed. |
| Registration opening and closing dates | Pending. All activation gates stay closed. |
| Privacy contact, retention period | Pending |
| Public domain / production origin | Pending |
| Organiser identity | IEEE NSUT (from existing brief) |
| Festival year | 2027 |
| Number of days | 5 (approved) |

## 7. Decision record (approved 2026-11-12)

| ID | Decision | Consequences for the build |
| --- | --- | --- |
| D1 | **HackNSUT registration happens on a separate website.** This site has an informational `/hacknsut` Mission Control page and links to the external site only once its real URL is supplied. | No team creation, captain or member invite flow, team API routes, `teams` or `team_members` tables, or cross-site auth or sync. The URL is a pending `Fact`: no domain and no placeholder link is shown until it is confirmed. `/register/hacknsut` redirects to `/hacknsut`, and HackNSUT can never enter the internal form. |
| D2 | **Vercel is the primary platform** (preview + production). The Dockerfile is kept as a fallback. | Neon (pooled runtime URL, unpooled migration URL), Upstash Redis rate limiting, `after()` delivery plus Vercel Cron outbox recovery, `attachDatabasePool`, platform client-IP header, Vercel-scoped env vars and secrets, headers and CSP in `next.config.ts`, CDN caching for versioned 3D assets. Nothing is deployed and no production credentials are configured in Phase 1. |
| D3 | **No mandatory participant accounts in v1.** | Event-first forms with the existing idempotency and receipt handling. |
| D4 | **Keep Barlow Condensed, DM Sans and Space Mono.** | Existing local font files and OFL licences preserved. |
| D5 | **In-house procedural shaders plus original or appropriately licensed textures.** | Documented provenance and optimisation strategy (ARCHITECTURE §6.7). |
| D6 | **Mobile uses optimised static images, not WebGL, in v1.** | Lite tier is stills-only. |
| D7 | **Origin (Day 1) is the Planet Arrival hero planet.** | Hero and galaxy share one planet. |
| D8 | **Event fees are not confirmed.** Events are not assumed free. No payment gateway. | `fee` is a pending `Fact` on every event. All real registration activation gates stay closed. No pricing or opening dates are displayed. Paid events need a separately approved payments phase; until then an event with a confirmed fee cannot open online registration. |

## 8. Phase overview

Full detail, dependencies and exit criteria are in [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md).

| Phase | Name | Depends on |
| --- | --- | --- |
| 0 | Discovery and planning (this set). **Approved.** | n/a |
| 1 | Foundation: decisions, dependencies, config, tokens, content model, route skeletons | 0 + D1 to D8 (recorded) |
| 2 | Design system and UI primitives | 1 |
| 3 | 3D engine foundation and asset pipeline | 1 |
| 4 | Planet Arrival hero | 2, 3 |
| 5 | Galaxy expedition and direct day navigation | 4 |
| 6 | Content routes: days, events, schedule, HackNSUT, archive, FAQ | 2 (+ stills from 3) |
| 7 | Registration v2 and services | 1 (parallel to 3 to 6) |
| 8 | Hardening: performance, accessibility, security, SEO, cross-device QA | 4 to 7 |
| 9 | Launch: staging, provider activation, real submission test, release | 8 + organiser facts |

Critical path: 1, 3, 4, 5, 8, 9. Registration (7) is the main parallel track.
