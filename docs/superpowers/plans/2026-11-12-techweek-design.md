# TechWeek Original-Brand Design Implementation Plan

> **For agentic workers:** Use `superpowers:executing-plans` for task-by-task native implementation; `superpowers:subagent-driven-development` is the alternative if that execution method is selected. Steps use checkboxes for tracking. Do not launch competing execution workflows.

**Goal:** Deliver a coherent Space Odyssey event site with original branding, real public imagery, and demonstrable Hallmark/Impeccable/Taste design improvements.

**Architecture:** Preserve the Next.js App Router and existing typed interaction state. Consolidate the visual tokens and content contracts before editing the shared hero/sections; keep backend integration as a separately gated vertical slice.

**Tech Stack:** Next.js 16, React 19, strict TypeScript/TSX, Tailwind CSS 4, existing Playwright/Axe checks and local assets.

**Spec:** `docs/SKILLS_EXECUTION_PLAN.md`; coverage ledger: `docs/SKILL_APPLICATION_MATRIX.md`.

## Global constraints

- Deep navy, purple and gold Space Odyssey theme; original white/cyan TechWeek logo stays unchanged.
- TSX for components; TypeScript for modules/tests/scripts; `allowJs: false`.
- No invented dates, fees, speakers, sponsors or participation claims.
- Keep all working routes, IDs, handlers and saved-plan behaviour; no route or component-tree deletion.
- Preserve ordinary document scrolling, zoom, reduced motion and keyboard focus.
- No provider requests, paid generation or production deployment from a design task.
- Current local workspace has no assumed Git/remote workflow. Do not initialise Git or manufacture commits merely to satisfy a template.

## Review focus

1. Original logos must load at 320px and desktop without a substitute mark or colour filter.
2. The title, supporting sentence and primary action must fit 1280×800 without clipping.
3. Long programme titles, non-Latin text and unavailable registration must remain usable.
4. Real photos must not become unsupported claims about people, year or current sponsors.
5. Motion-off/no-JavaScript paths must leave content visible and actions understandable.

## Task 1: Product, asset and visual contracts

**Files:** create `PRODUCT.md`, `DESIGN.md`, `docs/design/homepage.md`, `lib/public-assets.ts`; consult `docs/PUBLIC_ASSETS.md` and existing components/CSS.

**Interfaces:** `PublicPhoto = { src: string; alt: string; credit?: string }`; export `expeditionPhotos: readonly PublicPhoto[]`. The logo remains `/android-chrome-512x512.png`; icons remain the original public files.

- [ ] Read the actual skill sources linked in the matrix: Impeccable context/init/document, Hallmark preflight/brand truth, Taste frontend brief inference and Karpathy. Reuse known user answers; follow any remaining mandatory interview step without inventing product facts.
- [x] Inspect every candidate photo before selecting it; preserve visible credit/watermark. Record unconfirmed provenance rather than assigning a year/name.
- [x] Capture the committed visual brief and the permitted change set. No unrelated framework changes.
- [x] Verify every manifest path exists, titles/captions match inspected imagery, and all current controls are inventoried.

## Task 2: Tokens and the first viewport

**Files:** create `app/tokens.css`; modify `app/globals.css`, `components/Brand.tsx`, `components/Expedition.tsx`; add `tests/visual-contract.spec.ts`.

**Interfaces:** retain `Brand({ preload?: boolean })`, existing section IDs and interaction handlers. Tokens use role-based CSS custom properties; no duplicate parallel palette.

- [ ] Read Hallmark's required design/gate references, Impeccable's craft floor, Taste frontend and ECC design-system instructions before editing.
- [x] Capture the actual current header/hero and raw detector findings. Separate tool detections from verified defects.
- [x] Consolidate colour/font tokens and the container/spacing scale. Replace mixed italic/gradient headline emphasis, tiny tracked labels and decorative status signals with coherent type hierarchy. Preserve the requested purple/gold palette.
- [x] Make the actual event identity and one primary expedition action clear above the fold. Retain original branding and current interactions.
- [x] Add a browser test that waits for fonts/logo load at 1280×800 and asserts the hero title, supporting sentence and primary action bounding boxes remain inside the viewport. At 320px, assert no clipped actions and original `.brand-mark` is loaded.
- [x] Run `npm run typecheck` and the affected browser tests; fix actual failures without weakening assertions.

## Task 3: Authentic public-photo section

**Files:** create `components/ExpeditionGallery.tsx`; modify `components/Expedition.tsx`, `app/globals.css`, `lib/public-assets.ts`; extend `tests/visual-contract.spec.ts`.

**Interfaces:** `ExpeditionGallery({ photos }: { photos: readonly PublicPhoto[] })`; consumes the inspected manifest from Task 1. Use Next Image with dimensions/sizes and below-fold lazy loading.

- [ ] Read Hallmark imagery/anatomy and Impeccable layout/clarify guidance. Select a composition that serves the event story, not a wall of every file.
- [x] Render the selected real images with factual alt text and preserved credit. No inferred 2027 session/person captions and no old sponsor wall.
- [x] Add browser checks for loaded images, accessible text, stable reserved image dimensions and 320px layout. Include a long-caption fixture where a caption is used. Evidence: `tests/gallery-stress.spec.ts` and `docs/UI_READINESS.md`.
- [x] Verify keyboard navigation and responsive composition alongside existing mission controls.

## Task 4: Mission details, mobile and motion alignment

**Files:** modify `components/Expedition.tsx`, `components/FlightPlanList.tsx`, `components/UiLab.tsx`, `app/globals.css`; extend existing `tests/accessibility.spec.ts`, `tests/expedition.spec.ts`, `tests/stress.spec.ts`.

**Interfaces:** preserve the current typed mission/modal states and local-storage key; no automatic account registration. Preserve the pause control and labelled simulator.

- [x] Run the motion opportunity/review skills read-only. No additive motion selected; a keyboard scroll failure was reproduced before the subtraction fix. `docs/MOTION_REVIEW.md` and `plans/001-immediate-keyboard-navigation.md` record the scoped audit/execution; the latter was written after the fix.
- [x] Apply appropriate mobile/accessibility guidance and the current design tokens to all empty, saved, removed and unavailable states.
- [x] Keep motion visible-by-default with no-JavaScript content and a reduced-motion path. Do not animate layout or keyboard navigation for decoration.
- [x] Test 320px, doubled fixture text, RTL names, blocked/malformed storage, keyboard focus, pause/offscreen behaviour and unavailable registration. Add a no-JavaScript page check for the static event content.
- [x] Run `npm test` and `npm run typecheck`; retain the development-only fixtures.

## Task 5: Integrated visual and delivery review

**Files:** update `docs/UI_REVIEW.md`, `docs/SKILL_APPLICATION_MATRIX.md`; create the actual Hallmark/Impeccable artifacts under their documented local paths.

- [x] Run the Hallmark rendered sweep through the real dev server, subject to its renderer prerequisites. If only static checks run, state that limitation explicitly.
- [x] Run Impeccable's mechanical detector once over the completed change batch and perform its bounded desktop/mobile review.
- [x] Resolve verified blocking issues, record permitted exceptions with reasons, and preserve working IDs/links/handlers. Do not claim the current baseline already passes.
- [x] Run `npm run typecheck`, `npm test`, `npm run build`; verify `/dev/ui-lab` remains 404 in production and the original favicon is selected.
- [x] Record actual scoped execution in the matrix, linking artifacts/results. Unrelated/conditional skills and missing protocol evidence remain explicit.

## Subsequent vertical slice

Registration gets its own plan after fields/crew rules and provider configuration are known. It will cover the actual Neon/Drizzle → confirmation → Brevo/Sheets flow, S3 upload signing, Turnstile/rate limiting and analytics. Do not substitute an unconnected form or invented success state for that slice.

## Self-review

This plan covers the design scope, original assets, TSX constraints, existing functionality, skill-source provenance and actual verification. Task 1 defines `PublicPhoto`; Task 3 consumes that exact type. The five review-focus conditions are assigned to Tasks 1–4. No backend implementation is silently included without its requirements.

## Execution record

Implemented: original-brand navigation, shared tokens, event-identity hero and locally generated key art, original photo manifest/gallery/viewer, preserved interactions, strengthened visual/no-JavaScript/mobile tests, independent finish review, production build and smoke checks. Full results and procedural limits: `docs/REDESIGN_REVIEW.md`. No claim is made that every optional skill protocol or backend phase is complete.

Continuation: `docs/UI_READINESS.md` records gallery/storage edge cases, keyboard motion removal, branded recovery and sharing. Historical unchecked read-before-edit entries are retained rather than retroactively certifying their original ordering.
