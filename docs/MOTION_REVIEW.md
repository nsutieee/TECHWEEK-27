# Focused motion review — 12 November 2026

Scope: the current TechWeek landing page, native dialogs and its browser navigation. Sources read: the local `find-animation-opportunities`, `review-animations` (including `STANDARDS.md`), `improve-animations` (including `AUDIT.md` and `PLAN-TEMPLATE.md`) and `remove-animations` instructions. The improvement audit was focused on accessibility; this is not a claim to have run every optional deep audit or real-device profile.

## Reconnaissance

Next/React, CSS transitions/keyframes and browser scrolling; no motion library. The shared vocabulary is `--duration-fast: 150ms`, `--duration-ui: 200ms`, `--ease-out: cubic-bezier(.23, 1, .32, 1)`. No new timing vocabulary was necessary.

| Surface | Driver / properties | Timing | Frequency and purpose | Protection |
| --- | --- | --- | --- | --- |
| Section navigation | Browser smooth scroll | Browser-defined | Occasional pointer navigation; retains spatial context | Immediate for visible keyboard focus and reduced motion |
| Primary button press | CSS transform, scale .98 | 150ms, shared ease-out | Repeated feedback | No transform/transition for keyboard focus; reduced motion disables movement |
| Button hover | CSS background-color | 200ms ease | Repeated pointer feedback | Hover/fine-pointer media query; no layout movement |
| HackNSUT radar | CSS transform rotation | 24s linear loop | Ambient marketing explanation of Mission Control | Visitor pause, offscreen/hidden-document pause, dialog pause, reduced motion |
| Tabs, saved list, simulator numerals, menus and dialogs | Immediate state changes | None | Functional reading/navigation | No reveal delays or animation-dependent focus |

Search covered `app` and `components`: no `transition: all`, animated layout properties, scroll reveals, numeric count-up on mount, springs, gesture tweens, motion-library shorthands, parent CSS-variable frame drivers, `requestAnimationFrame` loops or animation-end unmount dependencies. The simulator uses a one-second clock, not frame-based animation. There are no drag/swipe controls to audit.

## Opportunity pass

No new animation survived the opportunity gate.

| # | Location | Today | Purpose | Frequency | Suggested motion |
| --- | --- | --- | --- | --- | --- |
| — | Current page | Existing restrained motion is sufficient | — | — | None selected |

Rejected candidates:

- Mission tab/list entrances in `components/Expedition.tsx`: functional data is being read; motion would slow repeated browsing.
- Native dialog/menu entrances: keyboard initiation is common; protected focus and immediate navigation matter more than an entrance effect.
- Gallery/section reveal staggers: no missing explanation; they would hide content from fast scrolling and no-JavaScript visitors.
- Simulator digit flips: these are functional time values; a decorative transition adds no information.

Verdict: retain the existing space scene and controlled radar. The useful change is removing motion from keyboard navigation. There is no additive opportunity to hand off to an animation implementation plan.

## Review findings

| Before | After | Why |
| --- | --- | --- |
| Global `html { scroll-behavior: smooth }` also animates keyboard anchor navigation. The destination was still 1481.75px below the viewport when it received focus. | `html:has(:focus-visible) { scroll-behavior: auto }` | Focus and its destination must arrive together; keyboard-triggered movement fails the gate. |
| `.button` retains background/transform transitions when visibly keyboard-focused, although its keyboard press transform is already disabled. | `.button:focus-visible { transition: none }` | Remove the residual keyboard transition; retain the existing focus outline and immediate state feedback. |

**Feel-breaking regression:** the keyboard destination mismatch was reproduced by a browser test before changing CSS. It now reaches the viewport immediately with focus intact. The exact remediation is recorded in `../plans/001-immediate-keyboard-navigation.md`; that file is an execution record, not a claim that a plan was approved before implementation.

**Performance:** the radar animates transform, with an observer/visibility flag rather than a React update every frame. Background-color feedback can paint a small button area; it is not evidence of compositor-only rendering. No desktop result is presented as a real-phone frame-rate measurement.

**Accessibility:** reduced motion remains static, with immediate color/state feedback. Pointer-hover styles are gated. Offscreen pause, manual pause/resume, dialog focus and keyboard navigation have browser coverage. Manual screen-reader, Safari and physical-device feel checks remain unperformed.

## Removal pass

| # | Location | Was | Verdict | Deciding branch |
| --- | --- | --- | --- | --- |
| 1 | `app/globals.css`, html focus rule | Smooth keyboard scrolling | Deleted for visible keyboard focus | Keyboard-triggered |
| 2 | `app/globals.css`, button focus rule | Inherited 150/200ms transitions | Deleted for visible keyboard focus | Keyboard-triggered |

Deliberately kept:

- Pointer section scrolling: spatial continuity during occasional exploration, with a reduced-motion alternative.
- Primary button pointer press feedback: subtle .98 scale at 150ms; communicates that a deliberate press registered.
- Radar: a documented Mission Control marketing illustration, retained under the skill's documented-decision rule with explicit pause/visibility controls. It is an intentional ambient exception, not a loading indicator or live telemetry claim.

Cleanup: no orphaned keyframes, imports, callbacks or dependencies resulted. Nothing is uninstalled. The changes subtract keyboard movement; they add no new animation. Browser regression checks cover the changed path, but perceived speed on physical mobile hardware remains unmeasured.
