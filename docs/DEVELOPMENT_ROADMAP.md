# TechWeek '27: Development Roadmap

Each phase ends at a gate. A phase is not done until its exit criteria in [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md) pass and the project lead approves. No phase starts without that approval (CLAUDE.md).

Sizes are relative effort (S, M, L, XL), not calendar promises. Dates depend on organiser inputs that are not yet known.

---

## 1. Dependency graph

```
                  [0 Planning] ── approval + D1..D8
                        |
                  [1 Foundation]
                   /     |      \
                  v      v       v
     [2 Design system] [3 3D engine] [7 Registration v2] <── organiser rules (per event)
            |    \        |    \             |
            |     \       |     \ stills     |
            |      v      v      v           |
            |   [4 Planet Arrival hero]  [6 Content routes] <── organiser content
            |            |                   |
            |            v                   |
            |   [5 Galaxy + day navigation]  |
            \            |                  /
             v           v                 v
                  [8 Hardening and QA]
                         |
                         v
                  [9 Launch] <── provider accounts, domain, confirmed facts
```

**Critical path:** 1, 3, 4, 5, 8, 9.
**Parallel tracks after Phase 1:** design system (2) alongside the 3D engine (3); registration (7) runs alongside 3 to 6; content routes (6) start after 2 and use stills from 3.

## 2. Phases

### Phase 0: Discovery and planning (approved 2026-11-12)

- Deliverables: CLAUDE.md and the seven planning documents.
- Exit: approved; D1 to D8 decided (MASTER_PLAN §7).

### Phase 1: Foundation (M)

Goal: a clean base that every later phase builds on, with nothing visual yet.

| Work item | Detail |
| --- | --- |
| Record decisions | D1 to D8 recorded in MASTER_PLAN §7 |
| Safe baseline | Local git repository with the untouched baseline committed; baseline checks recorded before any change |
| Dependencies | Exact-pinned creative stack: `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `@gsap/react` (installed now to retire React 19.3 peer-compatibility risk before Phase 3). `@upstash/*` and `@vercel/functions` move to **Phase 7**, when the code that uses them is written (no unused runtime dependencies). |
| TypeScript and lint hardening | Compiler flags and lint rules in ARCHITECTURE §13; all fallout fixed without behaviour change |
| Next config | Evaluate Cache Components on a branch (result: deferred to Phase 4, ARCHITECTURE §3); security headers; production-only CSP report-only; `/register/hacknsut` redirect; immutable caching for versioned `/scene/*` assets |
| Styles | Tokens in Tailwind 4 `@theme static` with the default palette reset; new primitives and semantics; `next/font/local` over the existing TTF files (woff2 conversion moves to Phase 8 because it needs a Brotli encoder not present locally) |
| Content model | `content/` with `Fact<T>`, five days, planets, an empty event catalog, HackNSUT as external, Zod schema and unit tests; `lib/site-config.ts` kept as a compatibility adapter until Phase 7 |
| Route skeletons | `/days/[day]`, `/events/[slug]`, `/schedule`, `/hacknsut`, `/register/[slug]`, metadata, `sitemap`, `robots`; the existing home and `/register` pages are preserved until their rebuild phases |
| Project docs | Rewrite `DESIGN.md`, `PRODUCT.md` and `README.md` for '27 |
| CI | Unit tests added to `npm test` and the CI workflow (bundle-size report moves to Phase 4, when the 3D chunk exists) |

Skills: `ecc:typescript-patterns`, `ecc:coding-standards`, `ecc:nextjs-turbopack`, `impeccable` (`init`, `document`), `superpowers:verification-before-completion`.
Depends on: Phase 0 approval.
Risk: Cache Components migration surprises, mitigated by the documented fallback.

### Phase 2: Design system and UI primitives (M)

Goal: every reusable piece of UI, built, stated and accessible, before any page composition.

- Components in DESIGN_SYSTEM §8 with all states, in `/dev/ui-lab` (existing route, extended), with Demo, Worst case, Empty and One fixtures (`break-ui`).
- Site header, mobile menu, footer, skip link, motion toggle, day rail (no scroll behaviour yet), status readout, `PendingFact`, form primitives, dialog, disclosure, HUD frame.
- Contrast verification of every token pair by tooling.
- Skills: `emil-design-eng`, `hallmark` (Floor), `taste-skill` (pre-flight), `impeccable` (`critique`, `polish`), `ecc:accessibility`, `mobile-native`.
- Depends on: 1.

### Phase 3: 3D engine foundation and asset pipeline (L)

Goal: the scene engine and five authored planets in a lab, with stills rendered from them.

- `scene/` module: tier detection, store, canvas host with frameloop control, error boundary and context-loss fallback, Activity hide and show handling.
- Material system (ARCHITECTURE §6.5) and all five planets authored in `/dev/planet-lab`, with the spacecraft and starfield.
- Asset pipeline: KTX2 and meshopt, self-hosted transcoder, provenance file.
- Still rendering route and `scripts/build-stills.ts`; all locked frames exported (hero desktop and mobile, five stations, five day headers, OG bases).
- Flight path module with unit tests.
- Skills: `animation-performance`, `agent-skills:webperf`, `figma:figma-shaders` (only if a reference is supplied).
- Depends on: 1. Needs D5 and D7 answered.
- Risk: art quality versus performance on integrated GPUs, mitigated by lab measurement before Phase 4 and LOD and tier demotion.

### Phase 4: Planet Arrival hero (M)

Goal: the first screen, finished to launch quality in every tier.

- Hero composition (CREATIVE_DIRECTION §5) with stills as the LCP and the canvas upgrade in the full tier.
- Class B fade-in, Class D ambient, pointer parallax, and the hero pull-back scroll (MOTION_SPECIFICATION §4).
- Header behaviour over the hero.
- Adopt Cache Components with a designed `<Suspense>` + `connection()` registration-state boundary (ARCHITECTURE §3 adoption plan), or record why not.
- Skills: `hallmark` hero review, `emil-design-eng`, `impeccable` `critique`, `animation-performance`.
- Depends on: 2, 3.

### Phase 5: Galaxy expedition and direct day navigation (L)

Goal: the signature moment and the direct day navigation.

- Pinned galaxy section, camera flight, five DOM chapters, LOD, and per-planet ambient.
- Day rail with pointer, keyboard, reduced-motion and lite behaviours; focus management; hash updates.
- Lite and static stacked variants.
- Retire `components/Expedition.tsx` and the three concept destinations.
- Mission Control feature section, archive and FAQ sections on the home page.
- Skills: `animate`, `review-animations`, `ecc:accessibility`, `browser-qa`.
- Depends on: 4.

### Phase 6: Content routes (M)

Goal: every page a visitor can reach, rendering confirmed facts and honest pending states.

- `/days/[day]`, `/events/[slug]`, `/schedule`, `/hacknsut` (with the 24-hour dial), `/register` (event picker), privacy content update, per-day OG images, JSON-LD `Event` only for events with confirmed dates and venue.
- Skills: `impeccable` (`clarify`, `harden`), `design:ux-copy`, `ecc:seo`.
- Depends on: 2 (+ stills from 3). Organiser content fills in as it arrives, so the phase can close with pending facts.

### Phase 7: Registration v2 and services (L, parallel)

Goal: event-first registration, production-ready behind the existing activation gate.

- Contract v2 (individual only), policy checks, `isRegistrationOpen` (fee must be confirmed free, D8), schema v2 migration, capacity concurrency, distributed rate limiting (install `@upstash/ratelimit`, `@upstash/redis`), Turnstile hardening, `after()` delivery, a **GET** handler for Vercel Cron recovery on `/api/internal/deliveries`, `attachDatabasePool` (install `@vercel/functions`), Brevo template, Sheets columns and neutralisation, S3 signature check, purge script, PostHog taxonomy. Remove the `lib/site-config.ts` adapter.
- **No HackNSUT registration, no teams, no team API routes or tables (D1).** HackNSUT stays an external link from `/hacknsut`.
- **No payments (D8).** All activation gates stay closed until organisers approve rules, fees and opening dates.
- Registration UI: event-first form, error summary, receipt, upload step, all content states.
- Skills: `ecc:security-review`, `ecc:postgres-patterns`, `ecc:database-migrations`, `agent-skills:security-and-hardening`, `superpowers:test-driven-development`. Reviews: `ecc:security-reviewer`, `ecc:database-reviewer`.
- Depends on: 1. Real activation needs per-event rules, confirmed free fees and opening dates from organisers.

### Phase 8: Hardening and QA (M)

Goal: prove the whole site meets every non-functional requirement.

- Performance budgets on lab and real devices; Lighthouse CI enforced.
- Full accessibility audit: axe on every route and tier, keyboard and screen-reader passes (NVDA + Firefox or Chrome, VoiceOver + Safari macOS and iOS, TalkBack + Chrome), 400% zoom.
- Security: CSP enforcement decision, header verification, dependency audit, independent security review.
- Cross-browser and device matrix (ACCEPTANCE_CRITERIA §6).
- `browser-qa` report with a SHIP or DO NOT SHIP verdict; `impeccable:impeccable-finish-reviewer` pass.
- Depends on: 4, 5, 6, 7.

### Phase 9: Launch (S, gated by external inputs)

- Production domain, Neon production branch and migration, Upstash, Turnstile production keys, Brevo verified domain (SPF, DKIM, DMARC), Sheets tab, S3 bucket and CORS, Vercel Cron or a scheduler, PostHog project.
- `npm run check:launch` green. An authorised real submission per registration mode is checked end to end (DB, email, sheet, upload). Rollback rehearsed.
- Post-launch watch: 48 hours of delivery-failure and error monitoring.
- Depends on: 8, organiser facts and provider accounts.

## 3. Organiser inputs and when they block

| Input | Needed by | Blocks |
| --- | --- | --- |
| Answers to D1 to D8 | Phase 1 start | Received 2026-11-12 |
| HackNSUT external registration URL | Phase 6 (soft) | `/hacknsut` shows a non-clickable pending state until supplied |
| Event fees (free or paid) per event | Phase 7 activation | No event can open online registration until its fee is confirmed free; paid events need an approved payments phase |
| Sign-off on the five planet intents and hero copy | Phase 4 | Hero and chapter copy (placeholders allowed until then) |
| Festival dates per day | Phase 6 (soft), Phase 9 (hard) | Day pages show "To be announced" until confirmed |
| Event catalog (titles, days, times, venues) | Phase 6 (soft) | Event pages, schedule |
| Per-event registration rules | Phase 7 activation | Opening registration |
| HackNSUT facts (date, start time, team size, eligibility, tracks) | Phase 6 | Dial countdown and the information shown on `/hacknsut` |
| Privacy contact and retention period | Phase 9 (hard) | Registration cannot open (existing gate) |
| Domain and provider accounts | Phase 9 | Launch |
| Additional photography and credits | Phase 6 (soft) | Archive depth |

## 4. Working agreements

- **One phase at a time on the critical path**, with parallel tracks only where this graph allows.
- **Vertical slices inside a phase:** build a component end to end (states, accessibility, tests) before starting the next.
- **Test first for logic** (contract, policy, tier, flight path, rate limits): write the failing test, then the code.
- **Evidence over claims:** each gate report lists the commands run and their real output, screenshots taken, and what was not verified.
- **No speculative features:** nothing outside the routes and components in these documents without an approved change.
- **Commit hygiene:** a local git repository was initialised in Phase 1 (baseline commit `28bcda7`; no remote). Conventional Commits, one logical change per commit. Pushing to a remote needs the project lead's approval.

## 5. Risk register

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Realistic planets miss the frame budget on integrated GPUs | Medium | High | Lab benchmarks in Phase 3, LOD, DPR clamp, tier demotion, stills fallback |
| Pinned scroll scene fights keyboard and screen-reader users | Medium | High | DOM-first chapters, focus jump rule, rail-based navigation, reduced-motion stacked layout |
| Organiser facts arrive late | High | Medium | `Fact<T>` pending states, so the site ships truthfully incomplete |
| Cache Components incompatibility with the canvas or ScrollTrigger under `<Activity>` | Medium | Medium | Explicit hide and show lifecycle tests; documented fallback config |
| Registration spike at opening | Medium | High | Distributed rate limits, idempotency, outbox decoupling, Neon pooling, load test in Phase 8 |
| Email deliverability (institutional spam filters) | Medium | Medium | Verified domain with SPF, DKIM and DMARC; plain-text part; test sends to common university domains |
| Scope creep (accounts, payments, admin UI) | Medium | High | D3 and D8 decided up front; any change goes through MASTER_PLAN |
| 3D asset licensing | Low | High | Provenance file; CC0 or CC BY only; generated or authored textures preferred |
| `HackNSUT-Website-main/` (separate CRA site in the repo root) leaks into tooling or deployment | Medium | Low | Excluded from tsconfig and (pending hook approval) ESLint; `.vercelignore` and `.dockerignore` exclusions in Phase 9 |
| Drei's `stats-gl` bundles a second copy of three (0.170) | Low | Medium | Never import Stats or Perf monitors in production code; bundle check in Phase 4 |
