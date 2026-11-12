@AGENTS.md

# TechWeek '27: instructions for AI agents

Website for **TechWeek '27**, IEEE NSUT's university technology festival.
Theme: Space Odyssey / Galactic Expedition. Tagline: **BEYOND THE KNOWN.**

## Current phase

**Phase 0 approved 2026-11-12. Phase 1 (Foundation) implemented 2026-11-12, awaiting review. Phase 2 and Phase 3 are NOT approved.**

- Do not start a phase until the project lead explicitly approves it. Approval of one phase does not extend to the next.
- When a phase is approved, update this line with the phase number and date.

## Read before working

| Task | Read |
| --- | --- |
| Anything | `docs/MASTER_PLAN.md` (decisions, open questions, facts register) |
| Visual or copy work | `docs/CREATIVE_DIRECTION.md`, `docs/DESIGN_SYSTEM.md` |
| Animation, scroll or 3D | `docs/MOTION_SPECIFICATION.md`, `docs/ARCHITECTURE.md` §6 |
| Routes, data, registration, security | `docs/ARCHITECTURE.md` |
| Planning or gate checks | `docs/DEVELOPMENT_ROADMAP.md`, `docs/ACCEPTANCE_CRITERIA.md` |
| Any Next.js API | The matching guide in `node_modules/next/dist/docs/` (Next 16.4: `proxy.ts` not middleware, Cache Components, async request APIs) |

Where these documents conflict with `DESIGN.md`, `PRODUCT.md`, `README.md` or the older files in `docs/`, the planning set wins. The older files describe the previous three-destination build and will be rewritten in Phase 1.

## Locked decisions (change only with the project lead's written approval)

1. Planet Arrival hero: a massive realistic purple planet and a small spacecraft.
2. Cinematic scroll-driven galaxy exploration with direct day navigation.
3. Five days = five planets: **Origin, Nexus, Forge, Aurora, Zenith** (Day 1 to 5).
4. Event-first registration.
5. HackNSUT: Mission Control, a 24-hour hackathon.
6. Desktop cinematic; mobile fast and accessible.
7. Hybrid cinematic realism + stylized futuristic UI; deep navy, purple, solar gold.
8. The original TechWeek logo and supplied photographs are never altered.

## Approved product decisions (D1 to D8, full record in docs/MASTER_PLAN.md §7)

- **D1:** HackNSUT registers on a **separate website**. `/hacknsut` is informational. Its external link appears only once the real URL is confirmed in `content/hacknsut.ts`. Never build HackNSUT teams, invite codes, team routes or team tables here, and never invent its URL.
- **D2:** Vercel is primary (preview + production); the Dockerfile stays as a fallback. Do not deploy or configure production credentials without approval.
- **D3:** no participant accounts in v1.
- **D4:** keep Barlow Condensed, DM Sans and Space Mono (`app/fonts.ts`).
- **D5:** in-house procedural shaders plus original or licensed textures, with provenance.
- **D6:** mobile uses static images, not WebGL.
- **D7:** Origin (Day 1) is the hero planet.
- **D8:** event fees are unknown; never assume free and never show pricing or opening dates. No payments. All activation gates stay closed.

## Facts policy (non-negotiable)

Never invent dates, times, venues, speakers, sponsors, prizes, fees, eligibility, team sizes, capacities, deadlines, registration rules, statistics or testimonials. Facts live in `content/` as `Fact<T>` (`confirmed` with a source, or `pending`). Pending facts render "To be announced". No countdown runs without a confirmed time. If you need a fact that is pending, ask; do not guess.

## Stack

Next.js 16 App Router, React 19, strict TypeScript (`.ts`/`.tsx` only), Tailwind CSS 4, Drizzle + Neon Postgres, Zod, S3 presigned POST, Brevo HTTP, Google Sheets API, Cloudflare Turnstile, distributed rate limiting (Upstash), PostHog (consent-gated), Three.js + React Three Fiber v9 + Drei, GSAP + ScrollTrigger + @gsap/react. `motion` only with written justification, and never in the same tree as GSAP or R3F.

## Commands

On Windows PowerShell, use `npm.cmd` if script execution is restricted.

```sh
npm run dev            # dev server
npm run build          # production build
npm run typecheck      # next typegen && tsc --noEmit
npm run lint           # eslint
npm test               # unit + server (node:test + PGlite) + browser (Playwright)
npm run test:unit      # content model, schema rules, token contrast
npm run test:server
npm run test:browser
npm run db:generate    # drizzle-kit generate (review the SQL before applying)
npm run db:migrate     # apply migrations (unpooled URL)
npm run check:launch   # reports missing launch configuration; prints names, never values
```

## Repository rules

- `legacy/` is a verified archive. Never modify it.
- `HackNSUT-Website-main/` is a separate HackNSUT website source (Create React App). Never modify it; it is excluded from this app's TypeScript project and must stay out of lint, build and deployment.
- Content and facts live in `content/`. `lib/site-config.ts` is a compatibility adapter derived from it (removed in Phase 7).
- Preserve `public/` assets, the logo, archive photos and their credits.
- Dev-only routes under `app/dev/` must `notFound()` in production.
- Do not install dependencies, run migrations against remote databases, send email, write to real Sheets or upload to real buckets without explicit approval.
- A local git repository exists (initialised in Phase 1, no remote). Commit with Conventional Commits; never push without approval.
- Cache Components is evaluated but **not enabled** (docs/ARCHITECTURE.md §3); adoption is a Phase 4 gate item.

## Engineering rules (full standard: ARCHITECTURE §13)

- No `any`; validate every boundary with Zod; derive types from schemas.
- Discriminated unions for state, with `assertNever`; `Result` values for expected failures.
- `readonly` props and data; immutable updates. Scene code may mutate three.js objects in `useFrame` but must not allocate per frame.
- Named exports (except Next-required defaults); no barrels; no `enum`.
- `import 'server-only'` in server modules; `'use client'` only on leaf islands; `scene/` and `lib/motion/` are client-only.
- No React state updates per frame, scroll event or pointer move. GSAP writes the scene store; R3F reads it.
- Every GSAP usage goes through `useGSAP` with a scope.
- Named constants instead of magic numbers; small functions; early returns.

## Design rules (full system: DESIGN_SYSTEM.md)

- Tokens only: no literal colours or font families outside the token file.
- Gold is the only action colour; purple is planetary; navy is the interface. Dark only. Square corners.
- No eyebrows, tracked-caps labels, section numbers, middle-dot meta strings, decorative status dots, gradient text, card-in-card or overlaid image tags. Uppercase is allowed only for the wordmark and the tagline.
- Instrument (HUD) styling only frames real data (truthful telemetry).
- No em or en dashes in visitor-facing copy. One label per intent: "Explore the days", "Register", "Enter Mission Control".
- Labels above inputs; errors below; no placeholder-as-label; 16px inputs; 44px targets.

## Motion rules (full spec: MOTION_SPECIFICATION.md)

- If a motion is not in the spec, it does not ship. Add it to the spec first.
- Animate `transform` and `opacity` only; never `transition: all`; never animate layout properties.
- UI feedback under 300ms; never animate keyboard-initiated actions; hover only under `(hover: hover) and (pointer: fine)`.
- Stills are always the LCP; WebGL is a full-tier upgrade only. No scroll hijacking or smooth-scroll libraries.
- Honour `prefers-reduced-motion` and the site "Pause motion" toggle everywhere.

## Skill routing

| Need | Skill |
| --- | --- |
| Interaction feel, animation decisions, motion review | `emil-design-eng`, `animate`, `review-animations`, `animation-performance` |
| Art direction floor and anti-slop | `hallmark:hallmark` (Floor always; full runs only when named), `taste-skill:taste-skill` |
| Visual critique and polish | `impeccable:impeccable` (`critique`, `polish`, `audit`, `harden`, `document`) |
| Design plan discipline | `frontend-design:frontend-design`, `ecc:frontend-design-direction` |
| TypeScript and code quality | `ecc:typescript-patterns`, `ecc:coding-standards` |
| Accessibility | `ecc:accessibility`, `ecc:frontend-a11y` |
| Browser verification | `ecc:browser-qa`, `ecc:e2e-testing` |
| Mobile polish | `mobile-native` |
| Worst-case content | `break-ui` |
| Database and security | `ecc:postgres-patterns`, `ecc:database-migrations`, `ecc:security-review` |
| Before claiming done | `superpowers:verification-before-completion` |

`ecc-conventions` is installed but describes the ECC repo itself; do not apply it here.

## Verification before claiming done

1. Run `npm run typecheck`, `npm run lint` and the relevant tests, and report their real output.
2. Check the rendered UI at 375, 768, 1440 and 1920 wide (plus 320 for narrow-risk components), in the static and full tiers, with reduced motion on and off.
3. Check the item against `docs/ACCEPTANCE_CRITERIA.md`.
4. Report anything not verified as not verified. Never claim a pass you did not observe.
