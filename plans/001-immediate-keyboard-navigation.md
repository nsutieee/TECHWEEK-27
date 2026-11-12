# 001 — Make keyboard destinations immediate

- **Status:** DONE
- **Commit:** unavailable; this workspace has no Git checkout (`git rev-parse --short HEAD` fails).
- **Severity:** HIGH
- **Category:** Accessibility / purpose and frequency
- **Estimated scope:** one CSS file; two rules, plus an existing browser test file.

## Problem

In `app/globals.css:9`, `html { scroll-behavior: smooth; ... }` applies to keyboard activation as well as pointer navigation. The reproduced regression in `tests/accessibility.spec.ts` focused Missions and pressed Enter; `#missions` acquired focus while its top remained 1481.75px below the viewport. The button at line 51 also inherits transitions while keyboard-focused.

This document records the selected finding and its executed resolution. It was written after the failure/fix cycle; it does not imply a prior approval ceremony.

## Target

Keep the existing pointer scroll behaviour and focus ring. Add exactly:

```css
html:has(:focus-visible) { scroll-behavior: auto; }
.button:focus-visible { transition: none; }
```

The existing `.button:focus-visible:active { transform: none; }` remains. There is no new duration or curve because the target is immediate.

## Repo conventions

CSS lives in `app/globals.css`; the shared motion tokens live in `app/tokens.css`. Existing reduced-motion rules and the keyboard press exception are the exemplars. No JavaScript input-modality detector is required.

## Steps and boundaries

1. Add the focused-document override immediately after the base html rule.
2. Add the focused-button transition override beside the existing active-focus rule.
3. Preserve pointer states, section IDs, focus outlines, dialog lifecycle and the radar controls.

No dependencies, markup changes, easing retuning or new animations belong to this fix. Reassess source drift before reusing this execution record.

## Verification

- `npx playwright test tests/accessibility.spec.ts --grep "keyboard navigation reaches"`: destination focused and top in the 0–40px range immediately after Enter.
- Affected accessibility/expedition checks retain dialog restoration, pause/offscreen behaviour and reduced motion.
- `npm run typecheck`, the full browser suite and `npm run build` are the integrated checks recorded in `docs/UI_READINESS.md`.
- Browser feel check: keyboard navigation snaps to its destination. Pointer navigation retains the existing browser scroll. A zero-duration keyboard action has no slow-motion frames to inspect.
- Done when focus and scroll agree without hiding content or changing the pointer interaction. No real-device gesture assessment is claimed; the feature has no custom gesture.
