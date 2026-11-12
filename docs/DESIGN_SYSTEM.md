# TechWeek '27: Design System

Source of truth once implemented: `app/styles/tokens.css` (Tailwind 4 `@theme`). Until Phase 1 lands, `app/tokens.css` holds the incumbent values. This document defines the target values and rules; where they differ from the incumbent, this document wins.

Related: [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md) (why), [MOTION_SPECIFICATION.md](MOTION_SPECIFICATION.md) (motion tokens in use).

---

## 1. Principles

1. **Every colour, font, radius, shadow, duration and easing goes through a token** (Hallmark Floor 1). No literal hex or `font-family` outside the token file.
2. **One action colour: solar gold.** Purple is planetary material. Navy is the interface.
3. **Square geometry.** Radius 0 for every interface surface. Circles are reserved for planets, planet glyphs, the 24-hour dial and day nodes.
4. **Tonal depth, not shadows.** Surfaces separate through navy steps and hairlines. Light-and-shadow modelling belongs to planets only.
5. **Truthful telemetry.** Instrument styling only frames real information (§6).
6. **Dark only.** `color-scheme: dark`. No light theme in v1.

## 2. Token architecture

Three layers, all in one file:

```
primitive   --color-navy-900, --color-gold-300, --font-display ...   (raw values)
semantic    --color-bg, --color-text, --color-action, --color-focus ... (meaning)
component   --button-height, --rail-node-size, --hud-bracket ...        (local constants)
```

- Components use **semantic** tokens. Primitives are referenced only by semantic tokens and by planet scene code.
- Tailwind 4: primitives and semantics are declared in `@theme`, so they generate utilities (`bg-surface`, `text-muted`). Tailwind's default palette is removed with `--color-*: initial;`, so off-system colours cannot be typed.
- The 3D scene reads planet colours from a TypeScript mirror (`scene/palette.ts`), generated from or checked against the CSS tokens in a unit test so the two cannot drift.

## 3. Colour

### 3.1 Primitives

Existing values are preserved (marked *) and extended into scales.

| Token | Hex | Note |
| --- | --- | --- |
| `navy-950` | `#04060f` | Deepest space, behind canvas |
| `navy-900` | `#080b17` | * Page background (`space`) |
| `navy-850` | `#0c1022` | Alternating band |
| `navy-800` | `#101321` | * Surface |
| `navy-700` | `#171a2b` | * Raised |
| `navy-600` | `#23283f` | Hover fill on surfaces |
| `navy-500` | `#343a58` | Disabled fill, track |
| `purple-100` | `#ece4f8` | Aurora ice highlight |
| `purple-200` | `#ddd0f3` | |
| `purple-300` | `#c9b5ea` | |
| `purple-400` | `#b49bdf` | * Planetary purple |
| `purple-500` | `#9277c9` | |
| `purple-600` | `#6f55a8` | Origin mid-band |
| `purple-700` | `#4e3a80` | Origin night side |
| `purple-800` | `#33255a` | |
| `gold-100` | `#f8ead0` | Zenith band highlight |
| `gold-200` | `#f4d9ac` | * Action hover |
| `gold-300` | `#e8c68b` | * Action, focus |
| `gold-400` | `#d9a85f` | Sun-rim, Forge fissure core |
| `gold-500` | `#c08a3e` | Ember |
| `gold-600` | `#94672a` | |
| `paper` | `#f2efe9` | * Primary text |
| `muted` | `#b2aebe` | * Secondary text |
| `soft` | `#958fa6` | * Tertiary text (large or non-essential only) |
| `control-line` | `#7d7690` | **New.** Input and checkbox borders (see §3.4) |
| `success` | `#9fd8b5` | Registration success, open state |
| `danger` | `#f2a7a0` | Errors |

Planet accents (UI tint for each planet's own elements only):

| Token | Hex |
| --- | --- |
| `planet-origin` | `#9277c9` |
| `planet-nexus` | `#7b8fd6` |
| `planet-forge` | `#d9a85f` |
| `planet-aurora` | `#c9b5ea` |
| `planet-zenith` | `#f4d9ac` |

### 3.2 Semantic tokens

| Token | Maps to | Use |
| --- | --- | --- |
| `bg` | navy-900 | Page |
| `bg-deep` | navy-950 | Behind the canvas, footer |
| `surface` | navy-800 | Panels, menus, dialogs |
| `surface-raised` | navy-700 | Dialog headers, selected rows |
| `surface-hover` | navy-600 | Pointer hover on surface items |
| `text` | paper | Body and headings |
| `text-muted` | muted | Supporting copy |
| `text-subtle` | soft | Metadata at 16px or larger only |
| `action` | gold-300 | Primary button fill, inline action text |
| `action-hover` | gold-200 | Fine-pointer hover |
| `action-text` | navy-900 | Text on gold |
| `focus` | gold-300 | Focus ring |
| `accent` | purple-400 | Planetary emphasis, never an action |
| `line` | `#c4bad129` | * Decorative hairlines |
| `line-strong` | `#c4bad15c` | * Section dividers |
| `line-control` | control-line | Form control boundaries (3:1 required) |
| `scrim` | `#080b178c` | * Text-over-image protection |
| `backdrop` | `#040610d9` | * Modal backdrop |
| `state-success` | success | |
| `state-danger` | danger | |
| `state-pending` | muted | "To be announced" |

### 3.3 Contrast (calculated against `bg` #080b17; re-verify with tooling in Phase 2)

| Foreground | Ratio on bg | Ratio on surface #101321 | Allowed for |
| --- | --- | --- | --- |
| paper | ~17.1 | ~16.1 | All text |
| muted | ~9.0 | ~8.5 | All text |
| soft | ~6.3 | ~5.9 | Text 16px and up |
| gold-300 | ~12.0 | ~11.3 | Text, focus ring, icons |
| purple-400 | ~8.1 | ~7.6 | Large text, accents |
| navy-900 on gold-300 | ~12.0 | n/a | Button labels |
| control-line | ~4.6 | ~4.3 | Control borders (needs 3:1) |
| line-strong (blended) | ~2.3 | n/a | **Decoration only, never a control boundary** |

Text over imagery or WebGL must meet 4.5:1 at the worst sampled point behind the text box. The hero composition (CREATIVE_DIRECTION §5) places text on the night side for this reason, and a scrim token is applied where needed.

### 3.4 Finding from the incumbent system

The existing `line-strong` hairline (`#c4bad15c`) blended over navy reaches about 2.3:1, below WCAG 1.4.11's 3:1 for component boundaries. New form controls use `line-control`. Existing hairlines stay decorative.

## 4. Typography

Faces (retained, D4): local OFL files in `public/fonts/`, loaded through `next/font/local` in `app/fonts.ts` (Phase 1) with `display: swap`, preload for display and body, and Arial-derived size-adjusted fallbacks. The token `--font-*` values reference the `--font-face-*` variables that `next/font` sets on `<html>`.

**Known gap (Phase 2):** `dm-sans.ttf` is a static 400-weight file, but it has always been declared as covering 400 to 700. DM Sans text styled at 500 or 600 therefore renders at regular 400 weight today. Phase 1 preserves that rendering exactly. Phase 2 adds the real 500 and 600 OFL files (via `npm run fonts:download` with weight files) and re-baselines visuals. Woff2 conversion is a Phase 8 performance item.

| Role | Family | Use |
| --- | --- | --- |
| `font-display` | Barlow Condensed (700, 600) | Hero H1, tagline, HackNSUT title, planet names in chapters |
| `font-body` | DM Sans (400, 500, 600) | Everything else |
| `font-data` | Space Mono (400) | Numerals and times only: day index, clock, dates once confirmed |

### 4.1 Scale (fluid, rem-based, so zoom-safe)

| Token | Size | Line height | Tracking | Weight / family |
| --- | --- | --- | --- | --- |
| `display-xl` | `clamp(4rem, 2rem + 7vw, 8.5rem)` | 0.92 | -0.02em | 700 display |
| `display-lg` | `clamp(2.5rem, 1.5rem + 3.5vw, 4.5rem)` | 0.95 | -0.01em | 700 display |
| `heading-1` | `clamp(2.5rem, 1.6rem + 3vw, 4.25rem)` | 1.05 | -0.035em | 500 body |
| `heading-2` | `clamp(2rem, 1.4rem + 2vw, 3rem)` | 1.1 | -0.03em | 500 body |
| `heading-3` | `clamp(1.375rem, 1.15rem + 0.8vw, 1.875rem)` | 1.25 | -0.02em | 500 body |
| `body-lg` | `1.1875rem` | 1.7 | 0 | 400 body |
| `body` | `1rem` | 1.75 | 0 | 400 body |
| `small` | `0.875rem` | 1.6 | 0 | 400 body |
| `label` | `0.8125rem` | 1.5 | 0 | 500 body |
| `data` | `0.875rem` to `1rem` | 1.4 | 0 | 400 mono, `tabular-nums` |

Rules:

- Body never below 16px. Nothing below 13px.
- Measure: 68ch maximum for reading text.
- One H1 per page. Headings in order.
- `text-wrap: balance` on headings; `overflow-wrap: break-word; min-width: 0` on display heads (Hallmark Floor 5).
- Uppercase is permitted for exactly two things: the TECHWEEK wordmark and the BEYOND THE KNOWN. tagline. No tracked caps labels anywhere.
- No italic or colour accent on a single word inside a heading.
- Devanagari fallback: names and institutions may include Hindi. Append a system Devanagari stack (`'Noto Sans Devanagari', 'Nirmala UI', sans-serif`) to `font-body` and test with `break-ui`.

## 5. Layout

| Token | Value |
| --- | --- |
| `container` | 1280px (`80rem`), centred; gutters grow beyond it (Hallmark Floor 14) |
| `gutter` | `clamp(1rem, 5vw, 5rem)` + `env(safe-area-inset-*)` |
| `section-space` | `clamp(5rem, 10vw, 9rem)` |
| `header-height` | 72px desktop, 64px mobile (Taste: 80px max) |

- Grid: 12 columns from `lg`, 6 at `md`, 4 below. Tracks with images use `minmax(0, 1fr)`.
- Breakpoints: Tailwind defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536) plus `xs` 370 for the narrowest phones. Layouts are checked at 320, 375, 390, 768, 1024, 1280, 1440 and 1920.
- Every multi-column composition declares its below-`md` single-column form in the same component (Taste 4.7).
- `overflow-x: clip` on `html` and `body`; never `100vw` widths (Hallmark Floor 4).
- Heights use `svh` and `dvh`, never bare `vh`, on mobile (mobile-native).
- Each section layout family appears at most once on a page (Taste 4.7).

## 6. The instrument language (truthful telemetry)

The "stylized futuristic UI" is built from four primitives. Each is allowed **only when it frames real data or a real control**.

| Primitive | Form | Allowed on | Not allowed on |
| --- | --- | --- | --- |
| Hairline frame | 1px `line` or `line-strong` | Panels, the rail, the dial, tables | Wrapping every section |
| Corner brackets | 12px L-shapes at panel corners, `line-strong`, gold when focused or active | Interactive panels: the day rail, the registration panel, the Mission Control dial | Static text blocks, images |
| Mono numerals | `font-data`, tabular | Day index (01 to 05), confirmed dates and times, countdown, team size | Fake coordinates, sector codes, version strings, decorative numbers |
| Status readout | Icon + sentence-case text, colour plus text (never colour alone) | Registration state (Open, Closed, Full, To be announced), form progress | Decoration ("Signal acquired", "Systems nominal") |

Day index format: `Day 1` in body text and `01` in mono only inside the day rail and the chapter header (a real sequence, per frontend-design).

## 7. Shape, line and depth

- Radius: `0` everywhere. `9999px` only for circular primitives.
- Lines: 1px. No double borders. No `border-t` plus `border-b` on every row (Taste 9.F); separate list rows with one bottom hairline.
- Elevation: tonal steps `bg`, then `surface`, then `surface-raised`. No box shadows on UI. Planets alone use lighting.
- Backdrop blur: modal backdrop only, 6px or less (animation-performance: keep blur cheap).

### 7.1 Z-index scale

| Token | Value | Layer |
| --- | --- | --- |
| `z-canvas` | -1 | Fixed WebGL canvas and stills |
| `z-content` | 0 | Document |
| `z-rail` | 10 | Day rail, sticky in-page navigation |
| `z-header` | 20 | Site header |
| `z-overlay` | 40 | Mobile menu sheet |
| `z-dialog` | 50 | Native dialogs (top layer handles most cases) |
| `z-consent` | 60 | Analytics consent |
| `z-skip` | 70 | Skip link |

Arbitrary `z-[n]` values are banned (Taste 6.F).

## 8. Components

Every interactive component implements eight states: default, hover (fine pointer only), focus-visible, active, disabled, loading, error and success, where applicable. Content states follow ecc:frontend-design-direction: loading, empty, error, partial, success and permission. A component spec records a reason for each state it does not use.

| Component | Anatomy and rules | Key states and notes |
| --- | --- | --- |
| **Button / primary** | Gold fill, navy label, 13 to 14px semibold, min-height 48px, padding 16 by 24, Phosphor arrow icon | Hover: gold-200. Active: `scale(0.97)` in 160ms. Loading: label kept, spinner replaces icon, `aria-busy`. Disabled: navy-500 fill, muted text. One label per intent. |
| **Button / secondary** | 1px `line-control` outline, paper label | Hover: `surface-hover` fill |
| **Text action** | Gold text, icon after, min target 44px | Underline on hover and focus |
| **Site header** | Logo lockup, primary nav (Days, HackNSUT, Schedule, FAQ), Register button; single line at `lg` (Taste) | Becomes a menu button below `lg`. Absolute over hero, sticky with `surface` fill after the hero. |
| **Mobile menu** | Native `<dialog>` sheet from the top, full width | Focus moves to the first link; Escape and close restore focus to the toggle |
| **Day rail** | Five nodes (planet glyph + `01` to `05` + name). Vertical, left, sticky on desktop in the galaxy section. Horizontal scroller on mobile day pages. | Active node: gold bracket + `aria-current="true"`. Links work without JS (anchors). Target 44px or more. |
| **Planet chapter** | Planet name (display-lg), `Day N` and confirmed date or "To be announced", 1 to 2 sentence day intent, events preview list, "Open Day N" action | Content is fully in the DOM; the canvas is decorative |
| **Event row** | Title, time or "To be announced", registration status readout, chevron action. Rows separated by one hairline. No card-in-card. | Status uses icon + text |
| **Status readout** | Icon + text: Open / Closes {date} / Closed / Full / To be announced / Registration not required | Driven by `RegistrationPolicy`, never hand-typed |
| **Pending fact** | Renders `Fact<T>`: confirmed shows the value, pending shows "To be announced" in `state-pending` | The only way to print a fact; enforced by type |
| **24-hour dial** | SVG circle with 24 segments and mono numerals | States: static (no launchAt), countdown, live, complete. `role="timer"` only when live; otherwise `role="img"` with a label. Pause respects reduced motion. |
| **Form field** | Label above, optional hint, input, error below (Taste 4.6). No placeholder-as-label. | `aria-invalid`, `aria-describedby` to hint and error. Error text in `state-danger` with an icon. |
| **Text input / select** | 48px min height, `surface` fill, 1px `line-control` border, 16px text (prevents iOS zoom) | Focus: 2px gold ring, offset 2px. Error: danger border plus message. |
| **Checkbox (consent)** | 24px box with `line-control` border, label clickable | Required consent states the policy link |
| **Turnstile slot** | Reserved 65px height to prevent CLS | Load-failure message with retry; never a bypass |
| **File upload** | Native file input styled as a secondary button, PDF only, size limit shown | Progress readout, success, failure with retry; never blocks the registration receipt |
| **Error summary** | Top-of-form box listing errors as links to fields; receives focus on submit failure | `role="alert"` on appearance |
| **Receipt** | Confirmation heading, reference ID (mono), what happens next, upload step if applicable | Focus moves to heading; the reference is copyable |
| **Dialog** | Native `<dialog>`, square `surface`, visible close, internal scroll | Focus trapped by the platform, Escape closes, focus returns to the trigger |
| **Disclosure (FAQ)** | Native `<details>/<summary>`, plus icon rotates 45 degrees | No animation on keyboard toggle |
| **Archive figure** | Large photo, caption below (never overlaid), credit | Opens a native image dialog |
| **Footer** | Logo, nav repeat, privacy, texture credits, organiser | No version strings, no locale strip |
| **Motion toggle** | "Pause motion" control in the footer and the galaxy section | Required by WCAG 2.2.2 for ambient loops over 5s; persisted in localStorage with try/catch |

## 9. Imagery tokens

| Asset | Formats | Widths | Budget |
| --- | --- | --- | --- |
| Hero still (desktop) | AVIF, WebP | 1280, 1920, 2560 | 350KB or less at 1920 AVIF |
| Hero still (mobile, portrait crop) | AVIF, WebP | 390, 780, 1170 | 180KB or less at 780 AVIF |
| Planet station stills | AVIF, WebP | 640, 1280, 1920 | 200KB or less each at 1280 |
| Day page headers | AVIF, WebP | 1280, 1920 | 250KB or less |
| OG images | PNG via `opengraph-image.tsx` | 1200 x 630 | n/a |
| Archive photos | Existing JPEG through `next/image` | responsive | |

All images reserve their aspect ratio (no CLS). The hero still is the only `priority` / `fetchPriority="high"` image on a page.

## 10. Accessibility tokens

| Token | Value |
| --- | --- |
| `focus-ring` | 2px solid gold-300, offset 4px on buttons and links, 2px on inputs; appears instantly (no transition) |
| `target-min` | 44 x 44 CSS px (stricter than WCAG 2.2's 24px) |
| `motion-pref` | `prefers-reduced-motion` plus the site's own "Pause motion" toggle (`data-motion="paused"` on `<html>`) |

## 11. Do and don't

Do:

- Use semantic tokens in components and primitives only in scene code.
- Keep gold for the next action; keep purple for planets.
- Show "To be announced" for any unconfirmed fact through `PendingFact`.
- Verify text contrast over every still and every WebGL frame.

Don't:

- Add an eyebrow, numbered section label, middle-dot meta string or decorative dot.
- Put a card inside a card, or tags over photographs.
- Animate `width`, `height`, `top` or `left`, or use `transition: all`.
- Add a colour outside the token file, or a second action colour.
- Recolour or animate the original logo.
