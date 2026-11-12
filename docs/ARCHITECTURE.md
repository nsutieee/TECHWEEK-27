# TechWeek '27: Architecture

Scope: the whole application. Builds on the existing registration backend; replaces the front end.
Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (AGENTS.md). Next 16.4 differs from older versions: `proxy.ts` replaces `middleware.ts`, Cache Components replaces route-segment caching config, async request APIs are required, and Next no longer overrides `scroll-behavior`.

Related: [MASTER_PLAN.md](MASTER_PLAN.md) (decisions A1 to A12, open decisions D1 to D8).

---

## 1. Stack

| Concern | Choice | Version policy |
| --- | --- | --- |
| Framework | Next.js 16 App Router (installed 16.4.6) | Patch updates freely; minor updates after reading the upgrade guide |
| UI runtime | React 19 (installed 19.3.1) | |
| Language | TypeScript, strict (TS 6 API + TS 7 native preview, as installed) | `.ts`/`.tsx` only, `allowJs: false` |
| Styling | Tailwind CSS 4 (installed 4.3.5), CSS-first `@theme` tokens | |
| Data | Drizzle ORM (0.45) + Neon Postgres via `pg` (node-postgres) | |
| Validation | Zod 4 (installed 4.6) | Single source for runtime and compile-time types |
| Uploads | AWS S3 presigned POST (`@aws-sdk/s3-presigned-post`) | |
| Email | Brevo HTTP API (direct `fetch`, no SDK) | |
| Sheets | Google Sheets API v4 via `google-auth-library` | |
| Bot defence | Cloudflare Turnstile (explicit render, server siteverify) | |
| Rate limiting | `@upstash/ratelimit` + `@upstash/redis` (to install in Phase 1) | |
| Analytics | PostHog (`posthog-js`), consent-gated | |
| 3D | `three`, `@react-three/fiber` v9, `@react-three/drei` (to install) | Exact versions pinned (no caret) for the creative stack |
| Animation | `gsap` (ScrollTrigger, ScrollToPlugin, CustomEase), `@gsap/react` (to install) | Exact pins |
| Motion (`motion`) | **Not installed.** Add only with a written justification that CSS, WAAPI or GSAP cannot meet. Never in the same tree as GSAP or R3F. | |
| Icons | `@phosphor-icons/react` (installed) | |
| Tests | `node:test` + `tsx` + PGlite (server); Playwright + `@axe-core/playwright` (browser) | |

Not adopted, with reasons: Lenis or ScrollSmoother (scroll hijack harms accessibility, see A11); postprocessing libraries (bloom cost on integrated GPUs; glow is faked in shaders); React Compiler (no measured need; hot paths bypass React rendering); WebGPU renderer (A5).

## 2. System overview

```
                Browser
  +-----------------------------------------------------------+
  |  RSC HTML (stills = LCP) --> hydrate islands              |
  |   - SiteHeader, DayRail, forms (client islands)           |
  |   - SceneHost: detects tier --> full: lazy R3F Canvas     |
  |   - GSAP ScrollTrigger --> scene store --> useFrame       |
  |   - Turnstile widget, PostHog (after consent)             |
  +-------------------+----------------------+----------------+
                      | fetch JSON           | presigned POST
                      v                      v
  +-------------------------------+     +-----------+
  | Next.js route handlers (Node) |     |  AWS S3   |
  |  /api/v1/registrations (+teams)|    | (private) |
  |  /api/v1/.../uploads(+complete)|    +-----------+
  |  /api/internal/deliveries     |
  |  /api/health                  |
  +--+----------+-----------+-----+
     |          |           |
     v          v           v
  Upstash    Turnstile    Neon Postgres (Drizzle)
  Redis      siteverify   registrations, teams, uploads,
  (limits)                event_capacity, delivery_jobs (outbox)
                               |
                 after() + cron sweeper
                               v
                    Brevo (email)   Google Sheets (organiser view)
```

## 3. Rendering strategy

- **Server Components by default.** Client components only at leaves that need state, effects, browser APIs or event handlers: header menu, day rail behaviour, SceneHost, forms, consent, the 24-hour dial.
- **Content is static TypeScript**, so every content route is prerendered at build time with `generateStaticParams`.
- **Cache Components (recommended, verified in Phase 1).** Enable `cacheComponents: true` and `partialPrefetching: true` per the Next 16.4 docs. Consequences to handle:
  - Remove `export const runtime = 'nodejs'` from the four route handlers (Node is the default runtime and the only one Cache Components supports).
  - Remove `export const dynamic = 'force-dynamic'` from `app/page.tsx` and `app/register/page.tsx`. Move request-time reads (registration open state, which depends on server env and the clock) into components wrapped in `<Suspense>` that call `connection()`, so the shell stays static.
  - Navigation uses React `<Activity>`: a hidden route keeps state, and its effects are cleaned up. The R3F canvas and all ScrollTriggers must release their GL context and listeners on hide and rebuild on show (see §6.8). Read `node_modules/next/dist/docs/01-app/02-guides/preserving-ui-state.md` first.
  - If verification fails, fall back to the default model with explicit `dynamic` only on the registration routes, and record the decision.
- **Proxy:** none planned. Headers go in `next.config.ts` `headers()`. A `proxy.ts` is added only if nonce-based CSP is chosen (§10.3).
- **Route transitions:** React `<ViewTransition>` crossfade between routes (see MOTION_SPECIFICATION §7).
- **Scrolling:** `<html data-scroll-behavior="smooth">` is not used. The site does not set global smooth scrolling (Next 16 no longer overrides it, and smooth scroll interferes with ScrollTrigger and keyboard jumps).

## 4. Directory structure (target)

```
app/
  layout.tsx                  root: fonts, tokens, header/footer, skip link, consent
  page.tsx                    Home (hero, mission brief, galaxy, Mission Control, archive, FAQ, final CTA)
  days/[day]/page.tsx         Day page; generateStaticParams over 5 days
  days/[day]/opengraph-image.tsx
  events/[slug]/page.tsx      Event detail; generateStaticParams over catalog
  schedule/page.tsx           Flat, accessible five-day schedule (no WebGL)
  hacknsut/page.tsx           Mission Control
  register/page.tsx           Event picker (event-first entry point)
  register/[slug]/page.tsx    Registration form for one event
  privacy/page.tsx            (existing, content updated)
  not-found.tsx, error.tsx, global-error.tsx
  sitemap.ts, robots.ts, manifest.ts, opengraph-image.tsx
  api/v1/registrations/route.ts                (existing, extended)
  api/v1/registrations/[id]/uploads/route.ts   (existing)
  api/v1/registrations/[id]/uploads/complete/route.ts (existing)
  api/internal/deliveries/route.ts             (existing)
  api/health/route.ts                          (existing)
  dev/ui-lab, dev/registration                 (existing, dev-only)
  dev/planet-lab/page.tsx     dev-only planet authoring and still rendering
  styles/tokens.css, styles/base.css, styles/fonts.css  (from app/tokens.css etc.)
components/
  ui/            Button, TextAction, Field, Input, Checkbox, Dialog, Disclosure, StatusReadout, PendingFact, HudFrame
  layout/        SiteHeader, MobileMenu, SiteFooter, SkipLink, MotionToggle
  home/          HeroArrival, MissionBrief, GalaxyExpedition, PlanetChapter, MissionControlFeature, Archive, Faq, FinalCall
  expedition/    DayRail, SceneHost (client), StationStill
  days/          DayHeader, EventList, EventRow
  hacknsut/      DayDial (24-hour dial), MissionBrief
  registration/  EventPicker, RegistrationForm, TeamStep, ErrorSummary, Receipt, UploadStep, Turnstile
  analytics/     AnalyticsConsent (existing, moved)
content/
  facts.ts       Fact<T> type and helpers
  festival.ts    festival-level facts (dates, venue, organiser, launchAt, privacy contact, retention)
  days.ts        five DayDefinition entries
  planets.ts     five PlanetDefinition entries (visual parameters)
  events.ts      FestivalEvent catalog (empty or pending until organisers confirm)
  faq.ts         FAQ entries (only confirmed answers)
  archive.ts     archive photo metadata and credits
  schema.ts      Zod schemas validating all content at build and in tests
scene/                        client-only; never imported by server components
  ExperienceCanvas.tsx        the single <Canvas>
  store.ts                    mutable scene store + coarse subscriptions
  tier.ts                     capability detection (pure + browser adapter)
  constants.ts                camera, scale, timing constants
  palette.ts                  colours mirrored from tokens (test-checked)
  flight/path.ts              camera spline, station positions (pure, tested)
  rig/CameraRig.tsx           reads store, positions camera in useFrame
  bodies/Planet.tsx, Atmosphere.tsx, Clouds.tsx, Rings.tsx, Aurora.tsx
  materials/planet-material.ts, atmosphere-material.ts, ring-material.ts
  shaders/*.glsl.ts           GLSL as tagged template strings (no loader config)
  objects/Spacecraft.tsx, Starfield.tsx, Sun.tsx
  assets/manifest.ts          URLs, sizes and per-tier variants
lib/
  db/ (existing)  registration/ (existing, extended)  server/ (existing, extended)
  motion/gsap.ts              client-only GSAP registration (plugins, CustomEase)
  motion/tokens.ts            durations and eases mirrored from CSS
  motion/use-reduced-motion.ts, use-motion-paused.ts
  analytics/events.ts         typed event taxonomy
  seo/metadata.ts, seo/json-ld.ts
public/
  scene/textures/*.ktx2, scene/models/*.glb, scene/basis/ (transcoder), scene/stills/*.avif|webp
tests/
  unit/ (node:test)  server/ (existing)  e2e/ (Playwright)  visual/ (baselines)
```

Moving existing files (`app/tokens.css`, `components/AnalyticsConsent.tsx`, etc.) happens in Phase 1, with imports updated and tests green before and after.

## 5. Routes

| Route | Purpose | Rendering | WebGL |
| --- | --- | --- | --- |
| `/` | Arrival, galaxy, Mission Control feature, archive, FAQ | Static shell + dynamic hole for registration state | Full tier only |
| `/days/[day]` (`origin`, `nexus`, `forge`, `aurora`, `zenith`) | Day intent, date, events of the day, next and previous day | Static | No (station still) |
| `/events/[slug]` | Event detail, rules, status, Register action | Static + status hole | No |
| `/schedule` | All five days as one accessible list; the no-JS and no-WebGL path to everything | Static | No |
| `/hacknsut` | Mission Control: brief, 24-hour dial, rules, team registration entry | Static + dial island | No |
| `/register` | Event picker: open events grouped by day | Static + status hole | No |
| `/register/[slug]` | Form for one event (individual or team mode) | Static shell + dynamic open-state check | No |
| `/privacy` | Notice, consent, retention, contact | Static | No |
| `/dev/*` | UI lab, registration fixture, planet lab | `notFound()` in production | Planet lab only |

Direct day navigation: the home galaxy rail anchors to `#day-origin` to `#day-zenith`; header "Days" links to `/days/[day]`; each day page links to its neighbours; `/schedule` lists everything.

Redirects: keep `/home` to `/`. Old in-page anchors from the previous build (`#missions`, `#hacknsut`, `#faq`) keep working as anchors or redirect to their new homes.

## 6. 3D architecture

### 6.1 Capability tiers

`scene/tier.ts` exposes a pure function `selectTier(signals): Tier` and a browser adapter that gathers the signals once after hydration.

| Tier | Selected when | Experience |
| --- | --- | --- |
| `static` | `prefers-reduced-motion: reduce`, `Save-Data`, no WebGL2, software renderer (SwiftShader, llvmpipe), `deviceMemory < 4`, WebGL context lost | Stills only, no scroll pinning, opacity-only transitions |
| `lite` | Coarse pointer or viewport under 1024px wide (all phones and most tablets), or `hardwareConcurrency < 4` | Stills with GSAP or CSS parallax and crossfades; no WebGL; no pinning on phones |
| `full` | Everything else (desktop with WebGL2) | One R3F canvas, scroll-driven camera flight |

- The server always renders the **stills**, so first paint and LCP are tier-independent (A1).
- Non-production builds accept `?scene=static|lite|full` for testing; production ignores it.
- PerformanceMonitor can demote `full` to a reduced-quality `full` (lower DPR, no clouds or aurora layers), and after sustained failure to `static`. It never promotes.

### 6.2 Load sequence (full tier)

1. HTML with the hero still (`priority`) paints. LCP is the still.
2. Hydration. `SceneHost` selects the tier.
3. On `requestIdleCallback` (2s timeout), `next/dynamic(() => import('@/scene/ExperienceCanvas'), { ssr: false })` loads the 3D chunk.
4. Hero assets load (Origin textures, spacecraft GLB); other planets load progressively while the user reads the hero.
5. The first frame renders to the canvas while it is still `opacity: 0`. When it is ready, the canvas crossfades over the still (MOTION_SPECIFICATION §4.1). The still is removed from paint after the fade, but kept in the DOM for context-loss recovery.

### 6.3 Canvas configuration

| Setting | Value | Reason |
| --- | --- | --- |
| Renderer | WebGL2 (R3F default `WebGLRenderer`) | A5 |
| `dpr` | `[1, 1.75]`, with AdaptiveDpr under PerformanceMonitor | 1440p and 4K panels without fill-rate collapse |
| `gl` | `{ antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false }` | Opaque canvas is cheaper |
| Tone mapping | AgX (verify against ACES in the planet lab; choose the one that holds purple without hue shift) | Saturated violets shift under ACES |
| Colour management | Linear workflow, sRGB output; albedo and emissive textures tagged `SRGBColorSpace` | |
| Camera | Perspective, `fov` 30 (long-lens compression makes planets feel huge), near 0.1, far 4000 | |
| `frameloop` | `'always'` while visible and not paused, `'never'` otherwise (IntersectionObserver + `visibilitychange` + motion toggle) | Zero GPU work off-screen |
| Position | `position: fixed; inset: 0; z-index: var(--z-canvas)`, `aria-hidden="true"`, `pointer-events: none` | The canvas is decoration; the DOM carries content and interaction |

### 6.4 Scene graph

```
<ExperienceCanvas>
  <PerformanceMonitor> <AdaptiveDpr/>
  <Sun/>                 directional light + sun disc sprite (single key light)
  <Starfield/>           3 instanced point layers, parallax by depth
  <CameraRig/>           reads store.progress, evaluates flight path
  <PlanetSystem>
     <Planet def={origin}/> ... <Planet def={zenith}/>   positioned on the path
  </PlanetSystem>
  <Spacecraft/>          hero only; unmounted when hero progress = 1
</ExperienceCanvas>
```

LOD: only the current and next station render full materials (surface, clouds, atmosphere and feature layers). Distant planets render as a simple lit sphere with atmosphere only.

### 6.5 Planet material system

One parametric material family, configured per planet from `content/planets.ts`:

| Layer | Technique | Used by |
| --- | --- | --- |
| Surface | Albedo from KTX2 texture or procedural fbm (domain-warped latitude bands for gas giants), normal map, lit by a single directional sun | All |
| Night-side emissive | Emissive mask multiplied by `1 - smoothstep(-0.1, 0.25, dot(N, L))` | Nexus (light lattice), Forge (fissures) |
| Specular | Ocean mask for sun glint | Nexus |
| Clouds | Separate shell, alpha texture, rotates faster; fake shadow by sampling the cloud map offset along the light direction | Origin, Nexus, Aurora |
| Atmosphere | Back-face shell at 1.025 to 1.06 x radius, additive, fresnel `pow(1 - dot(N, V), k)` scaled by sun-facing term; gold forward-scatter near the terminator gives the sun-rim | All (strength varies) |
| Aurora | Polar band emissive curtains, noise-animated | Aurora |
| Rings | Ring geometry with radial texture; planet shadow on rings via ray-sphere test; ring shadow on planet | Zenith |

- GLSL lives in `scene/shaders/*.glsl.ts` as template strings tagged `/* glsl */` (no bundler loader needed). Materials extend `ShaderMaterial` or patch `MeshStandardMaterial` via `onBeforeCompile`, chosen in the planet lab on quality versus cost.
- Uniforms are updated by mutating refs in `useFrame`. Never allocate inside `useFrame`: reuse module-level `Vector3` and `Color` instances.

### 6.6 Scene store and the GSAP / R3F boundary

```ts
// scene/store.ts (shape)
export type Tier = 'static' | 'lite' | 'full';
export type StationIndex = 0 | 1 | 2 | 3 | 4;

export interface SceneState {
  heroProgress: number;      // 0..1, hero pull-back, written by GSAP
  galaxyProgress: number;    // 0..1, galaxy section, written by GSAP
  station: StationIndex;     // derived; change events notify React
  paused: boolean;
  tier: Tier;
}
```

- **GSAP ScrollTrigger writes**, R3F `useFrame` **reads**. Neither writes the other's properties.
- The store is a plain mutable object, so per-frame reads cost nothing. React subscribes only to **coarse events** (`station` changed, `tier` changed, `paused` changed) through `useSyncExternalStore`, so the day rail re-renders five times per full scroll, not 60 times a second.
- No third-party state library is needed.

### 6.7 Assets

| Asset | Format | Budget (full tier) |
| --- | --- | --- |
| Planet albedo | KTX2 (ETC1S), 2048 x 1024; 4096 for Origin only when DPR is 2 or more and quality is high | 400KB or less each |
| Normal and mask maps | KTX2 (UASTC) 1024 x 512 | 250KB or less each |
| Spacecraft | GLB with meshopt compression, 1 material, baked AO | 300KB or less |
| Basis transcoder | Self-hosted in `public/scene/basis/` (CSP `'self'`) | |
| Total 3D transfer to first cinematic frame | | 2.5MB or less |
| Total 3D transfer for the whole galaxy | | 6MB or less |

Asset provenance (source, licence, author, version) is recorded in `public/scene/PROVENANCE.md`.

### 6.8 Lifecycle and resilience

- **Unmount and hide:** R3F disposes owned geometries and materials on unmount. Textures cached by `useLoader` are cleared when the home route is left. Under `<Activity hidden>` (Cache Components), the canvas sets `frameloop='never'` and ScrollTriggers are reverted through `useGSAP` cleanup. Phase 3 must verify there is no GL context leak across 20 back-and-forth navigations.
- **Context loss:** on `webglcontextlost`, the store switches to `static`, stills show again, and no retry loop runs.
- **Errors:** the canvas sits in an error boundary that falls back to `static`. A 3D failure never breaks the page.

### 6.9 Still rendering

`/dev/planet-lab` (dev-only) renders each locked camera frame offscreen at 2x and downloads PNGs. `scripts/build-stills.ts` converts them to AVIF and WebP at the widths in DESIGN_SYSTEM §9 and writes `content/stills.ts` with intrinsic sizes, so `next/image` can reserve space. Stills are committed artifacts (not built in CI) because rendering needs a GPU.

## 7. Content model

```ts
// content/facts.ts
export type Fact<T> =
  | { readonly status: 'confirmed'; readonly value: T; readonly source: string } // e.g. "Organiser email, 2027-01-10"
  | { readonly status: 'pending' };

export const pending = { status: 'pending' } as const;
```

```ts
// content/days.ts (shape)
export type DayId = 'origin' | 'nexus' | 'forge' | 'aurora' | 'zenith';

export interface DayDefinition {
  readonly id: DayId;
  readonly index: 1 | 2 | 3 | 4 | 5;
  readonly planetName: string;        // working names, approved
  readonly intent: string;            // creative one-liner, organiser sign-off required
  readonly date: Fact<string>;        // ISO date
}
```

```ts
// content/events.ts (shape)
export type RegistrationPolicy =
  | { readonly mode: 'pending' }                         // rules not yet confirmed
  | { readonly mode: 'none' }                            // open attendance, no registration
  | { readonly mode: 'external'; readonly url: string }  // confirmed external form
  | ({ readonly mode: 'individual' } & RegistrationWindow)
  | ({ readonly mode: 'team'; readonly teamSize: { readonly min: number; readonly max: number } } & RegistrationWindow);

export interface RegistrationWindow {
  readonly opensAt: string;                  // ISO with timezone
  readonly closesAt: string;
  readonly capacity: Fact<number>;           // pending means no limit is enforced or shown
  readonly rulesVersion: string;             // stored with each registration
  readonly rules: string;                    // published rules text
  readonly questions: readonly EventQuestion[];  // extra confirmed fields only
  readonly upload: { readonly accepted: false } | { readonly accepted: true; readonly required: boolean; readonly maxBytes: number };
}

export interface FestivalEvent {
  readonly slug: string;                     // /^[a-z0-9][a-z0-9-]{0,79}$/
  readonly dayId: DayId;
  readonly title: string;
  readonly summary: Fact<string>;
  readonly startsAt: Fact<string>;
  readonly endsAt: Fact<string>;
  readonly venue: Fact<string>;
  readonly registration: RegistrationPolicy;
  readonly flagship?: 'hacknsut';
}
```

- `content/schema.ts` validates the catalog with Zod in a unit test and at build: unique slugs, valid day IDs, `opensAt < closesAt`, team min no greater than max, capacity a positive integer, and questions with unique keys.
- `isRegistrationOpen(event, now, serviceConfig)` is a pure function, replacing and generalising today's `registrationIsOpen`. It returns a discriminated status (`not-required`, `pending`, `not-yet-open`, `open`, `closed`, `full`, `unavailable`). The UI renders that status; it never computes its own.
- `lib/site-config.ts` is migrated into `content/festival.ts` in Phase 1 and its tests updated. Its "invent nothing" defaults are preserved.

## 8. Registration architecture

### 8.1 Flow (event-first)

```
Event page --"Register"--> /register/[slug]
  1. Server renders the form for the event's policy (individual | team-create | team-join)
  2. Client: core fields + event questions + consent + Turnstile (action "register")
  3. Client generates Idempotency-Key (crypto.randomUUID), held in memory for safe retry
  4. POST /api/v1/registrations
       origin check -> content-type -> body <= 16 KiB -> rate limit (IP, then email+event)
       -> Zod parse (discriminated by mode; answers validated by the event's question schema)
       -> policy check (exists, mode matches, window open, capacity)
       -> idempotency lookup (replay returns the original receipt)
       -> Turnstile siteverify (hostname + action + idempotency_key)
       -> DB transaction: insert registration [+ team ops] [+ capacity increment] + outbox jobs
       -> 201 receipt
       -> after(): attempt this registration's outbox jobs immediately
  5. Receipt UI: reference, next steps, optional upload step
  6. Cron sweeper: POST /api/internal/deliveries (bearer CRON_SECRET) retries due jobs with backoff
```

### 8.2 Contract v2 (`lib/registration/contract.ts`)

```ts
const core = {
  eventSlug: slug,
  name: cleanText(100),
  email: normalisedEmail,
  institution: cleanText(160).or(z.literal('')),
  answers: z.record(z.string(), z.unknown()),   // re-validated against the event's question schema
  consent: z.literal(true),
  turnstileToken: z.string().min(1).max(2048),
};

export const registrationRequest = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('individual'), ...core }).strict(),
  z.object({ mode: z.literal('team-create'), teamName: cleanText(60), ...core }).strict(),   // D1
  z.object({ mode: z.literal('team-join'), inviteCode: inviteCode, ...core }).strict(),      // D1
]);
```

Receipt: `{ id, eventSlug, mode, team?: { name, inviteCode? }, upload?: { token, expiresAt } }`. The invite code is returned only to the captain, once, and is also emailed.

Error codes extend the existing set: `closed`, `invalid_request`, `captcha_failed`, `rate_limited`, `conflict`, `event_full`, `team_full`, `invite_invalid`, `unavailable`, `unauthorized`. `invite_invalid` is deliberately generic (it does not say whether a team exists).

### 8.3 Database schema v2 (additive migration)

Existing tables are kept. Additions:

| Table / column | Definition | Notes |
| --- | --- | --- |
| `registrations.mode` | `text` enum `individual` / `captain` / `member`, default `individual` | |
| `registrations.team_id` | `uuid null` references `teams.id` | D1 |
| `registrations.answers` | `jsonb not null default '{}'` | Validated before insert; never rendered back as HTML |
| `registrations.rules_version` | `text not null` | Proof of which rules were accepted |
| `registrations.status` | `text` enum `confirmed` / `cancelled`, default `confirmed` | Cancellation by organisers only |
| `teams` | `id uuid pk, event_id text, name text, name_key text, invite_code_hash text unique, captain_registration_id uuid, member_count int, locked_at timestamptz null, created_at` | `unique(event_id, name_key)`; `name_key` is the normalised name. D1. |
| `event_capacity` | `event_id text pk, capacity int not null, registered int not null default 0, check (registered <= capacity)` | Row exists only for events with a confirmed capacity |
| `delivery_jobs.template` | `text not null` (`registration-confirmed`, `team-created`, `team-joined`) | Kind stays `email` / `sheets` |
| Indexes | `registrations(event_id, created_at)`, `registrations(team_id)`, `teams(event_id)` | |

Concurrency:

- **Capacity:** `UPDATE event_capacity SET registered = registered + 1 WHERE event_id = $1 AND registered < capacity RETURNING registered` inside the insert transaction. No row returned means `event_full`.
- **Team size:** `SELECT ... FROM teams WHERE invite_code_hash = $1 FOR UPDATE`, check `member_count < max`, then increment in the same transaction.
- **Duplicates:** the existing unique `(email, event_id)` constraint.

Migrations: generated by drizzle-kit, reviewed by `ecc:database-reviewer`, applied with the **unpooled** Neon URL (`DATABASE_URL_UNPOOLED`), never edited after being applied. Renames use expand and contract.

### 8.4 Database connection (Neon)

- Runtime: node-postgres `Pool` against Neon's **pooled** endpoint (`-pooler` host), `max` 5, with the existing timeouts. This keeps interactive transactions, which the store needs.
- On Vercel (D2): register the pool with `attachDatabasePool` from `@vercel/functions` so idle clients close before instance suspension.
- TLS with certificate verification (existing behaviour, never disabled).

### 8.5 Distributed rate limiting

`lib/server/rate-limit.ts` becomes an interface with two adapters:

```ts
export interface RateLimiter {
  check(key: string, policy: RatePolicy): Promise<RateDecision>; // { ok: true } | { ok: false; retryAfterSeconds }
}
```

- Primary: Upstash sliding window (`@upstash/ratelimit`), prefix `tw27`, keys hashed (SHA-256 of IP or email; no raw PII in Redis).
- Fallback: the existing in-memory limiter, used only when Redis is unreachable, with a warning log. Turnstile still applies, so bots remain blocked even when degraded.
- Policies (initial engineering defaults, tuned with real traffic; these are abuse limits, not registration rules):

| Policy | Key | Limit |
| --- | --- | --- |
| `registration.ip` | client IP | 5 per minute, 30 per hour |
| `registration.email` | email + event | 3 per hour |
| `team-join.ip` | client IP | 10 per 10 minutes |
| `team-join.invite` | invite code hash | 20 per hour |
| `upload.registration` | registration ID | 10 per 10 minutes |

- Client IP comes from the platform's trusted header (on Vercel, the platform-set forwarded header). Otherwise `TRUSTED_CLIENT_IP_HEADER` (existing), never from an untrusted header.

### 8.6 Turnstile

- Explicit render, `action: 'register'`, `appearance: 'interaction-only'` where available, and a reserved slot to avoid CLS.
- Server: `POST https://challenges.cloudflare.com/turnstile/v0/siteverify` with `secret`, `response`, `remoteip` and `idempotency_key` (the request's Idempotency-Key, so a network retry can re-verify safely). Require `success`, `hostname` in the allowlist, and `action === 'register'`.
- Tests use Cloudflare's published test keys. There is never a production bypass.

### 8.7 Delivery (outbox)

- The existing lease-based job claiming is kept. Jobs are created inside the registration transaction, so a committed registration always has its jobs.
- `after()` attempts this registration's jobs right after the response. A cron sweeper retries failures: on Vercel Cron, every minute on Pro or every 5 minutes; on a container, an external scheduler with the bearer secret. Backoff is exponential with jitter, up to 8 attempts, then `failed_at` is set and the job is surfaced in logs.
- **Brevo:** HTML plus a text part, verified sender domain (SPF, DKIM, DMARC). Templates live in code as typed functions with escaped interpolation. Three templates: `registration-confirmed`, `team-created` (includes invite code), `team-joined`.
- **Sheets:** keep `valueInputOption=RAW` (values are never evaluated as formulas in Sheets). Add a mode, team and answers summary column. For CSV-export safety, prefix cells beginning with `= + - @` (or tab and carriage return) with an apostrophe. One tab, with organisers filtering by event (per-event tabs only if organisers ask).

### 8.8 Uploads (S3)

Existing design kept: bearer upload capability (HMAC) returned only in the receipt, presigned **POST** with conditions (`content-length-range` 1 byte to the event's `maxBytes`, `Content-Type: application/pdf`, exact key `registrations/{id}/{uuid}.pdf`, expiry 5 minutes). Completion does a `HeadObject` check plus a ranged `GetObject` of the first 5 bytes to confirm the `%PDF-` signature. Bucket: private, Block Public Access on, SSE-S3, CORS allowing `POST` from the site origin only, and a lifecycle rule aligned to the retention period.

### 8.9 Privacy

- India's DPDP Act 2023 applies: a notice at collection, specific consent, purpose limitation, a retention limit, and a grievance contact. The privacy contact and retention period are **pending facts**, and registration cannot open until they are confirmed (the existing gate is kept).
- Data minimisation: core fields only, plus confirmed per-event questions. No phone number, date of birth or ID document unless an organiser confirms the need.
- Retention: `scripts/purge-registrations.ts` deletes registrations, teams, uploads and their S3 objects after the confirmed retention period. Sheets rows are cleared by the organiser runbook.
- No personal data in analytics, logs, URLs or error messages (existing rule, kept).

## 9. Analytics (PostHog)

- Loaded only after explicit consent (existing). Settings: `autocapture: false`, `capture_pageview: 'history_change'`, `disable_session_recording: true`, `person_profiles: 'identified_only'`, and `identify()` is never called, so events stay anonymous.
- Optional same-origin reverse proxy (`/ingest` rewrite) so blockers do not skew counts, decided in Phase 7 with the privacy notice.
- Typed taxonomy in `lib/analytics/events.ts`:

| Event | Properties |
| --- | --- |
| `scene_tier_selected` | `tier`, `reason` |
| `day_navigated` | `day`, `via` (`rail` / `header` / `chapter` / `day_page`) |
| `galaxy_station_viewed` | `day` |
| `event_viewed` | `event_slug`, `registration_status` |
| `registration_started` | `event_slug`, `mode` |
| `registration_submitted` | `event_slug`, `mode` |
| `registration_succeeded` | `event_slug`, `mode` |
| `registration_failed` | `event_slug`, `code` |
| `upload_completed` / `upload_failed` | `event_slug` |
| `motion_paused` | `source` |

## 10. Security

### 10.1 Threat model

| Threat | Control |
| --- | --- |
| Bot or spam registrations | Turnstile (server-verified, action and hostname bound), distributed rate limits, idempotency |
| Duplicate or replay submissions | Idempotency-Key plus request hash (existing), unique `(email, event)` |
| Account or email enumeration | No lookup endpoint (existing), generic 409 and `invite_invalid` messages |
| Invite-code brute force | 10-character Crockford base32 code (50 bits), stored as an HMAC, rate-limited per IP and per code, team lock option |
| CSRF | Same-origin `Origin` check (existing), JSON-only content type, no cookie-based auth |
| XSS | React escaping; `dangerouslySetInnerHTML` only for JSON-LD serialised with `<` escaped; CSP (§10.3); answers never rendered as HTML |
| Malicious uploads | Presigned POST conditions, PDF signature check, private bucket, never served publicly from our origin |
| Formula or CSV injection | `RAW` writes plus apostrophe-prefix neutralisation (§8.7) |
| Header or email injection | Single-line text validation (existing `cleanText`), escaped templates |
| SSRF | No user-supplied URLs are fetched; outbound hosts are fixed |
| Secrets exposure | `server-only` imports, Zod-validated env, only `NEXT_PUBLIC_*` reaches the client, no secrets in logs |
| Resource exhaustion | Body cap (16 KiB, existing), rate limit before DB and Turnstile calls, timeouts on every provider call (existing `withDeadline`) |
| Supply chain | Lockfile committed, exact pins for creative libraries, `npm audit` in CI, Dependabot or Renovate weekly |

### 10.2 Headers (`next.config.ts`)

`Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (once the domain is final), `X-Content-Type-Options: nosniff` (existing), `Referrer-Policy: strict-origin-when-cross-origin` (existing), `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()`, `Cross-Origin-Opener-Policy: same-origin`.

### 10.3 Content Security Policy

Shipped first as `Content-Security-Policy-Report-Only`, enforced in Phase 8:

```
default-src 'self';
script-src 'self' 'wasm-unsafe-eval' https://challenges.cloudflare.com [inline policy: see below];
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:;
font-src 'self';
connect-src 'self' https://challenges.cloudflare.com https://<bucket>.s3.<region>.amazonaws.com [posthog host unless proxied];
frame-src https://challenges.cloudflare.com;
worker-src 'self' blob:;
object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
```

`'wasm-unsafe-eval'` is required by the KTX2 (Basis) and meshopt WebAssembly decoders. Next.js inline bootstrap scripts need either nonces (a `proxy.ts` that forces dynamic rendering, which conflicts with static prerendering) or hashes/SRI. The choice is made in Phase 8 with measured evidence, after reading `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`. Until then, the report-only policy collects violations.

## 11. Configuration

New and changed environment variables (added to `.env.example` in Phase 1; all server-only unless prefixed):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** URL (runtime) |
| `DATABASE_URL_UNPOOLED` | Neon direct URL (migrations only) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limiting |
| `TURNSTILE_ALLOWED_HOSTNAMES` | Comma-separated hostnames accepted from siteverify |
| `BREVO_SENDER_NAME` | Display name for confirmations |
| Existing | `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `REGISTRATION_TOKEN_SECRET`, `CRON_SECRET`, `BREVO_*`, `GOOGLE_*`, `AWS_*`, `S3_UPLOAD_BUCKET`, `TRUSTED_CLIENT_IP_HEADER`, `NEXT_PUBLIC_POSTHOG_*` |

`lib/server/config.ts` remains the single Zod-validated reader. `npm run check:launch` (existing) is extended to the new variables and reports names only, never values.

## 12. Deployment topology (D2)

| | Vercel (recommended) | Node container (existing Dockerfile) |
| --- | --- | --- |
| Compute | Fluid compute functions, Node runtime | `output: 'standalone'` behind a reverse proxy or CDN |
| Static and 3D assets | Vercel CDN, immutable cache headers | CDN in front of the container required for 3D assets |
| Cron | Vercel Cron to `/api/internal/deliveries` | External scheduler with bearer secret |
| DB pool | `attachDatabasePool` | Long-lived pool |
| Client IP | Platform header | `TRUSTED_CLIENT_IP_HEADER` from the trusted proxy |
| Previews | Per-branch preview deployments with preview env (Turnstile test keys, Neon branch) | Manual |

Environments: local (PGlite or a local Postgres, Turnstile test keys), preview (Neon branch, test keys, Brevo sandbox or allowlisted recipients, a separate Sheet tab), production.

## 13. TypeScript coding standards

These apply to every `.ts` and `.tsx` file. They implement `ecc:typescript-patterns` and `ecc:coding-standards`, adapted to this repo.

### 13.1 Compiler

Keep `strict: true` and add in Phase 1 (fixing any fallout in the same phase):

```jsonc
"noUncheckedIndexedAccess": true,
"exactOptionalPropertyTypes": true,
"noImplicitOverride": true,
"noImplicitReturns": true,
"noFallthroughCasesInSwitch": true,
"noPropertyAccessFromIndexSignature": true,
"forceConsistentCasingInFileNames": true
```

`verbatimModuleSyntax` is adopted if the Next build is clean with it; otherwise `consistent-type-imports` is enforced by ESLint.

### 13.2 Lint (additions to the existing flat config)

`@typescript-eslint/no-explicit-any: error`, `consistent-type-imports`, `switch-exhaustiveness-check`, `no-floating-promises` and `no-misused-promises` (type-aware via `parserOptions.projectService`), `no-non-null-assertion: warn`, and `react-hooks` rules on.

### 13.3 Rules

1. **No `any`.** Use `unknown` and narrow. A justified escape hatch needs a comment and a narrow scope.
2. **Validate at the boundary, trust inside.** Every request body, env var, content file, `localStorage` value and third-party response is parsed with Zod or a type guard. Types are derived from schemas (`z.infer`).
3. **Discriminated unions for state** (`Fact`, `RegistrationPolicy`, `RegistrationStatus`, `Tier`, form state), with `assertNever` in the `default` branch.
4. **Expected failures are values.** Domain functions return `Result<T, E>`; exceptions are for the unexpected. Wrap with `new Error(msg, { cause })`.
5. **Explicit types on exported functions and component props.** Inference for locals.
6. **`readonly` by default** for props, content and parameters. Immutable updates with spread. Exception: scene code mutates three.js objects and refs inside `useFrame` by design, and must not allocate per frame.
7. **No `enum`.** Use string-literal unions with `as const` and `satisfies`.
8. **Named exports** everywhere, except the default exports Next requires (`page`, `layout`, `route` handlers, `opengraph-image`, `sitemap`, and so on). No barrel files.
9. **Server and client boundaries are explicit.** Server-only modules `import 'server-only'` (existing pattern). `'use client'` only on leaf islands. `scene/` and `lib/motion/` are client-only and never imported by server components.
10. **Named constants, not magic numbers** (`scene/constants.ts`, `lib/motion/tokens.ts`).
11. **Small units.** Functions under about 50 lines, files under about 300 lines, nesting no more than 3 levels (early returns).
12. **Comments explain why**, not what. Public helpers get a one-line JSDoc when the name is not enough.
13. **Truthiness checks are explicit** (`=== undefined`); no `if (count)` where 0 is valid.
14. **Async:** `async/await` only; every promise is awaited or explicitly `void`-ed; provider calls have timeouts (`AbortSignal.timeout` or `withDeadline`).

### 13.4 Naming

| Thing | Convention | Example |
| --- | --- | --- |
| React component file | PascalCase `.tsx` | `DayRail.tsx` |
| Other modules | kebab-case `.ts` | `rate-limit.ts`, `planet-material.ts` |
| Hooks | `use-*.ts` exporting `useCamelCase` | `use-motion-paused.ts` |
| Types and interfaces | PascalCase, no `I` prefix | `FestivalEvent` |
| Constants | `SCREAMING_SNAKE_CASE` for true constants | `MAX_TEAM_NAME_LENGTH` |
| Zod schemas | camelCase + `Schema` suffix for new code | `registrationRequestSchema` |
| CSS tokens | kebab-case custom properties | `--color-action` |
| Analytics events | snake_case past tense | `registration_succeeded` |

### 13.5 React specifics

- No `setState` per frame, per scroll or per pointer move. Use refs, the scene store or GSAP.
- `useGSAP` (from `@gsap/react`) for every GSAP usage, with a `scope` ref, so cleanup and revert are automatic.
- Effects only synchronise with external systems. Derived data is computed during render.
- Forms use native elements and `FormData`. Client validation mirrors the server Zod schema, but the server decides.

## 14. Testing architecture (summary; requirements in ACCEPTANCE_CRITERIA §5)

| Layer | Tool | Covers |
| --- | --- | --- |
| Unit | `node:test` + `tsx` | Content schema, `Fact` helpers, `isRegistrationOpen`, `selectTier`, flight path maths, palette parity, rate-limit adapter, contract parsing, invite codes, CSV neutralisation |
| Server integration | `node:test` + PGlite (existing) | Migrations, idempotency, conflicts, capacity and team concurrency, outbox lease and retry, upload completion |
| Browser E2E | Playwright (existing config) | Navigation, day rail (pointer and keyboard), tiers via `?scene=`, reduced motion, registration flows with Turnstile test keys, error and empty states |
| Accessibility | `@axe-core/playwright` (existing) + manual | Every route, each tier |
| Visual | Playwright screenshots, static tier, 375 / 768 / 1440 / 1920 | Layout regressions (WebGL frames are smoke-tested by pixel sampling, not snapshotted) |
| Performance | Lighthouse CI + bundle size check | Budgets in ACCEPTANCE_CRITERIA §2 |
