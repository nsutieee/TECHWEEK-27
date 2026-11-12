# TechWeek '27: Acceptance Criteria

How "done" is decided. Every criterion is checkable by a command, a measurement or a recorded manual check. A gate report lists each item as pass, fail or not verified, with evidence. "Not verified" is never reported as a pass.

Related: [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) for phases.

---

## 1. Global definition of done (applies to every change)

- [ ] `npm run typecheck`, `npm run lint` and `npm test` pass, with real output recorded.
- [ ] No `any`, no unexplained `as` casts, no `@ts-ignore`, and no `eslint-disable` without a reason comment.
- [ ] New logic has tests written first (unit or server); new UI has an E2E or component-level check.
- [ ] Every visible state is implemented: loading, empty, error, partial, success and permission where they apply, or a recorded reason they do not apply (ecc:frontend-design-direction).
- [ ] Hallmark Floor holds: tokens only, no `transition: all`, focus-visible on every interactive element, a reduced-motion path, no invented facts, no eyebrows or tracked-caps labels, `overflow-x: clip`, a capped container.
- [ ] No visitor-facing em or en dashes; one label per intent (Taste).
- [ ] Every motion is listed in MOTION_SPECIFICATION with its numbers.
- [ ] Rendered check at 375, 768, 1440 and 1920 wide (plus 320 for narrow-risk components), with screenshots kept in the workspace.
- [ ] No new dependency without a recorded reason; creative libraries pinned to exact versions.
- [ ] No fact appears unless it is `confirmed` in `content/` with a source.
- [ ] Docs updated where behaviour, contracts or decisions changed.

## 2. Performance budgets

### 2.1 Loading (Lighthouse lab: mobile = Moto G Power emulation with slow 4G; desktop = default desktop profile)

| Metric | Home, mobile | Home, desktop | Other routes |
| --- | --- | --- | --- |
| LCP | 2.5s or less | 1.5s or less | 2.0s or less mobile |
| CLS | 0.05 or less | 0.05 or less | 0.05 or less |
| TBT | 200ms or less | 150ms or less | 150ms or less |
| Lighthouse Performance | 90 or more | 95 or more (3D deferred) | 95 or more |
| Field INP (p75, after launch) | Under 200ms | Under 200ms | Under 200ms |

### 2.2 Transfer

| Item | Budget |
| --- | --- |
| Route JS, home, lite and static tiers (gzip, excluding the 3D chunk, which must not be requested) | 150KB or less |
| 3D chunk (three + R3F + Drei subset + scene code, gzip) | 350KB or less, loaded only in the full tier and after idle |
| 3D assets to the first cinematic frame | 2.5MB or less |
| 3D assets for the whole galaxy | 6MB or less |
| Fonts (all faces, woff2, subset; the current `.ttf` files are converted in Phase 1) | 150KB or less |
| Hero still | 350KB or less desktop (1920 AVIF), 180KB or less mobile (780 AVIF) |

### 2.3 Runtime (full tier)

| Metric | Budget | Reference device |
| --- | --- | --- |
| Galaxy scroll frame time p95 | 16.7ms or less | Apple M1 MacBook Air at native resolution |
| Sustained FPS after adaptive degradation | 45 or more | Windows laptop with Intel Iris Xe at 1920 x 1080 |
| Long tasks during scroll | None over 50ms | Both |
| Estimated GPU memory (`renderer.info`, textures + geometry) | 300MB or less | Both |
| GL context leaks across 20 home and day navigations | 0 | Chrome |
| GPU work when the canvas is off-screen or the tab is hidden | Near zero (frameloop `never`) | Chrome performance panel |

### 2.4 Server

| Metric | Budget |
| --- | --- |
| `POST /api/v1/registrations` p95 (including Turnstile siteverify) | 1.2s or less |
| Load test: 20 registrations per second for 5 minutes (preview env, test keys) | No 5xx; only 429 above the limits; DB connections within the pool limit; zero duplicate rows |
| Confirmation email enqueued to sent (p95, healthy providers) | 60s or less |

## 3. Accessibility (WCAG 2.2 Level AA)

Automated (axe) on every route in every tier is **necessary, not sufficient** (browser-qa). Each criterion below has a manual check.

| SC | Requirement as applied here |
| --- | --- |
| 1.1.1 | The canvas is `aria-hidden`; stills that carry meaning have alt text; decorative stills use `alt=""` |
| 1.3.1, 1.3.2 | Landmarks (`header`, `nav`, `main`, `footer`); headings in order; DOM order matches the visual reading order in the pinned galaxy |
| 1.4.3, 1.4.11 | Text 4.5:1 (large 3:1), including over every still and WebGL frame at the worst point; control boundaries 3:1 (`line-control`) |
| 1.4.4, 1.4.10, 1.4.12 | 200% text resize and 400% zoom (320 CSS px) without loss of content or function; text-spacing overrides do not clip |
| 1.4.13 | Any hover or focus content is dismissible, hoverable and persistent |
| 2.1.1, 2.1.2 | Everything works by keyboard, including the day rail, forms, dialogs, the menu and the motion toggle; no traps |
| 2.2.2 | Ambient motion over 5 seconds can be paused (motion toggle); a live countdown can be paused or is not auto-updating text in a live region |
| 2.3.3 (AAA, targeted) | Motion from interaction can be disabled (reduced motion and toggle) |
| 2.4.1 | Skip link to `main` |
| 2.4.3 | Focus order follows the content; day-rail jumps move focus to the chapter heading |
| 2.4.6, 2.4.7 | Descriptive headings and labels; visible focus on every control |
| 2.4.11 | Focused elements are never hidden behind the sticky header or rail (`scroll-padding-top` set to the header height) |
| 2.5.8 | Targets at least 24 x 24px (the project standard is 44 x 44px) |
| 3.1.1 | `lang` set on `<html>` |
| 3.2.1, 3.2.2 | No context change on focus or input; the form never auto-submits |
| 3.3.1, 3.3.2, 3.3.3 | Labels above inputs, an error summary with links, field errors in text with fixes suggested |
| 3.3.7 | Participants never re-enter data already given; retries keep entered data in memory |
| 3.3.8 | No cognitive test: Turnstile is non-interactive by default, with a recoverable failure message |
| 4.1.2 | Native elements first; correct name, role and value on custom widgets (rail, dial) |
| 4.1.3 | Submission status, errors and receipt are announced (`role="status"` or `alert`) without a focus change where that is not appropriate |

Manual passes required at Phase 8: keyboard only; NVDA with Firefox or Chrome on Windows; VoiceOver with Safari on macOS and iOS; TalkBack with Chrome on Android; 400% zoom; Windows high-contrast or forced-colors mode (focus and borders survive); `prefers-reduced-motion` on.

## 4. Security requirements

- [ ] Every request body is parsed by the strict Zod contract; unknown fields are rejected.
- [ ] Same-origin check, JSON-only content type and the 16 KiB body cap on every public POST.
- [ ] Rate limits run before DB and Turnstile calls, are distributed (Upstash), and degrade safely to in-memory.
- [ ] Turnstile is verified server-side with hostname and action checks. There is no bypass path in production code (a code search proves it).
- [ ] Idempotent create: replay returns the original receipt; changed data under the same key returns 409.
- [ ] No endpoint returns another participant's data. No lookup by email.
- [ ] HackNSUT never enters the internal registration flow: `/register/hacknsut` redirects to `/hacknsut`, no catalog event uses the `hacknsut` slug, and no team routes or tables exist (D1).
- [ ] The HackNSUT external link renders only from a confirmed, `https:`-validated URL; otherwise a non-clickable pending state.
- [ ] No event can open online registration unless its fee is confirmed free (D8); all activation gates closed until approved.
- [ ] Uploads: private bucket, presigned POST conditions, PDF signature check, expiry of 5 minutes or less, CORS restricted to the site origin.
- [ ] Sheets writes use RAW; CSV-dangerous prefixes are neutralised (unit-tested).
- [ ] Secrets are only in server env; `server-only` on every server module; a client bundle search finds no secret names.
- [ ] Security headers present (ARCHITECTURE §10.2); CSP enforced or a documented report-only exception approved by the project lead.
- [ ] `npm audit` shows no high or critical vulnerabilities in production dependencies.
- [ ] Logs contain no email, name, token or IP (log-sampling check).
- [ ] An independent `ecc:security-reviewer` pass with all findings resolved or accepted in writing.

## 5. Testing requirements

| Suite | Minimum content | Gate |
| --- | --- | --- |
| Unit (`node:test`) | Content schema (5 days, unique slugs, valid windows); `Fact` rendering helper; `isRegistrationOpen` (every status, timezone edges); `selectTier` (every signal); flight path (stations at expected u, monotonic arc length); palette parity CSS to TS; motion token parity; rate-limit adapter fallback; contract parsing (rejections); HackNSUT exclusion and fee gating in the content schema; CSV neutralisation | Phase 1 onward |
| Server integration (PGlite) | Existing 20 tests kept passing; migration v2 up from v1; capacity race (parallel inserts never exceed capacity); duplicate email per event; idempotent replay; outbox lease, retry and final failure; upload completion with a wrong signature rejected | Phase 7 |
| E2E (Playwright) | Every route returns 200 and has one H1; header nav and mobile menu; day rail by pointer and by keyboard in each tier (`?scene=static|lite|full`); reduced-motion emulation; motion toggle persistence; registration happy path with Turnstile test keys; `/register/hacknsut` redirect; HackNSUT pending external CTA is not a link; each error code's UI; closed, pending and full states; receipt focus; 404 page | Phases 2 to 7 |
| Accessibility | axe on every route in static and full tiers, zero serious or critical violations; keyboard scripts for the rail, menu, dialog and forms | Every phase |
| Visual regression | Static-tier screenshots at 375, 768, 1440 and 1920 for every route; baselines committed; 0.1% pixel tolerance | Phase 2 onward |
| WebGL smoke | Full tier on headed Chrome: canvas non-blank (pixel sample), no console errors, context restored after a simulated loss falls back to stills | Phase 3 onward |
| Performance | Lighthouse CI on `/`, `/days/origin`, `/register` with the §2 budgets as assertions; bundle-size check | Phase 4 onward |
| Content truth | A test fails if any rendered page contains a date, time, venue or number that is not from a confirmed `Fact` (sampled pattern check + catalog review) | Phase 6 onward |

## 6. Browser and device support

| Tier | Browsers |
| --- | --- |
| Full | Chrome and Edge (last 2) on Windows and macOS; Firefox (last 2); Safari 17+ on macOS. WebGL2 required. |
| Lite | Safari on iOS 17+; Chrome on Android (last 2); Samsung Internet (latest); any browser under 1024px wide or with a coarse pointer |
| Static | Everything else that supports ES2022, plus any browser with JavaScript disabled (content and anchor navigation fully usable; registration needs JavaScript and shows a clear message) |

Physical devices for the Phase 8 matrix:

| Device | Purpose |
| --- | --- |
| Mid-range Android (around the INR 15,000 class) | Mobile performance floor |
| iPhone (recent) and a small iPhone (SE class) | Safari behaviour, 320 to 375 widths, safe areas |
| iPad | Lite tier at tablet widths |
| Windows laptop with Intel Iris Xe | Full-tier performance floor |
| Apple M1 MacBook Air | Full-tier reference |
| 4K desktop display | DPR clamp, large-container behaviour |

## 7. Content truthfulness

- [ ] Every date, time, venue, speaker, sponsor, prize, fee, capacity, team size and eligibility statement comes from a `confirmed` fact with a recorded source.
- [ ] Every pending fact renders "To be announced". No countdown runs without a confirmed time.
- [ ] Planet intents and hero copy carry organiser sign-off before launch.
- [ ] No 2023 sponsors, statistics or testimonials are carried into 2027.
- [ ] Archive photos keep their credits; texture licences are attributed.

## 8. Phase exit criteria

### Phase 0: Planning
- [x] Skill discovery reported with actual installed skills.
- [x] CLAUDE.md and the seven planning documents created; no application code modified; no dependencies installed.
- [x] Project lead approves the plan and answers D1 to D8 (2026-11-12).

### Phase 1: Foundation
- [ ] D1 to D8 recorded as decisions.
- [ ] Safe baseline: local git repository, baseline commit, baseline check results recorded.
- [ ] Creative dependencies installed with exact pins; peer ranges satisfied; production audit clean. (Rate-limit and Vercel packages deferred to Phase 7.)
- [ ] Hardened tsconfig on; all existing code compiles; the existing 20 server and 26 browser tests still pass.
- [ ] Hardened ESLint rules on, and the HackNSUT folder excluded from lint.
- [ ] Cache Components evaluated with evidence; decision and adoption plan documented; existing registration API routes unaffected.
- [ ] Tokens live in Tailwind `@theme` with the default palette reset; fonts via `next/font/local` (woff2 conversion deferred to Phase 8).
- [ ] `content/` model with `Fact<T>`; five days; HackNSUT external; fees pending; schema tests pass; `site-config` adapted without behaviour change.
- [ ] Route skeletons with metadata; sitemap and robots; `/hacknsut` informational with a non-clickable pending CTA; `/register/hacknsut` redirects.
- [ ] DESIGN.md, PRODUCT.md and README.md rewritten for '27.
- [ ] CI runs lint, typecheck, unit, server, E2E, build and audit.

### Phase 2: Design system
- [ ] Every DESIGN_SYSTEM §8 component exists in `/dev/ui-lab` with all states and Worst case and Empty fixtures.
- [ ] Contrast verified by tooling for every text and token pair in use.
- [ ] axe clean; keyboard checks for the menu, dialog, disclosure and rail.
- [ ] `impeccable critique` and the Taste pre-flight run, with findings fixed or waived on record.

### Phase 3: 3D engine
- [ ] Five planets, the spacecraft and the starfield authored in `/dev/planet-lab`; the five worlds are distinguishable in a grayscale thumbnail strip.
- [ ] Tier selection unit-tested; `?scene=` override works outside production only.
- [ ] Runtime budgets (§2.3) measured in the lab and recorded.
- [ ] Context-loss and error-boundary fallbacks proven by test.
- [ ] Activity hide and show cycle shows no GL leak over 20 navigations.
- [ ] All locked stills exported, within budget, with a provenance file complete.

### Phase 4: Hero
- [ ] Hero matches CREATIVE_DIRECTION §5 on desktop and mobile; headline, sentence and primary action visible at 1280 x 800 and at 390 x 844.
- [ ] LCP is the still in all tiers; budgets in §2.1 met for home.
- [ ] The canvas fade is invisible except for motion starting (side-by-side frame capture).
- [ ] Reduced motion and pause behaviour match MOTION_SPECIFICATION §9.
- [ ] Cache Components adopted per the ARCHITECTURE §3 plan (registration state, health and OG caching verified), or a recorded decision not to.

### Phase 5: Galaxy and day navigation
- [ ] Five stations with chapters; the rail works by pointer (animated), keyboard (instant), reduced motion (instant) and in lite and static (anchors).
- [ ] Focus lands on the chapter heading; Tab through all five chapters works; nothing focusable is invisible.
- [ ] Frame-time budgets met during a full scroll on both reference laptops.
- [ ] Old concept destinations and `Expedition.tsx` removed, with no dead links.

### Phase 6: Content routes
- [ ] All routes complete with confirmed facts or "To be announced"; content truth test passes.
- [ ] HackNSUT dial correct in all four states (static, countdown, live, complete) using fixed clocks in tests.
- [ ] OG images per day; JSON-LD only for confirmed events and validated.

### Phase 7: Registration v2
- [ ] Every §4 security item is checked.
- [ ] Server integration tests for capacity and idempotency races pass.
- [ ] E2E happy path and every error state for the individual mode.
- [ ] Vercel Cron recovery: GET handler with constant-time bearer check, proven by test.
- [ ] `after()` delivery plus cron retry proven with fault injection (provider down, then recovered).
- [ ] Registration stays closed until `isRegistrationOpen` conditions are met; `check:launch` lists the remaining inputs.

### Phase 8: Hardening
- [ ] All budgets (§2) met on lab and physical devices, with recordings saved.
- [ ] All §3 manual accessibility passes done, with issues fixed.
- [ ] CSP decision made and enforced (or an approved exception).
- [ ] Device matrix (§6) completed.
- [ ] `browser-qa` verdict **SHIP**; finish-review findings resolved.

### Phase 9: Launch
- [ ] Production providers configured; `npm run check:launch` green.
- [ ] One authorised real submission per enabled event type verified in the DB, email, Sheet and S3.
- [ ] Rollback rehearsed (previous deployment and migration plan).
- [ ] 48-hour post-launch watch with no unresolved delivery failures.

## 9. Release gate

A production release requires all of:

1. Phase 8 criteria complete with evidence.
2. Zero open critical or high findings (security, accessibility, correctness).
3. Content truthfulness checklist (§7) signed off by an organiser.
4. `browser-qa` report verdict SHIP. SHIP WITH FIXES is acceptable only with the project lead's written acceptance of each listed fix as post-launch work.
5. The project lead's explicit go.
