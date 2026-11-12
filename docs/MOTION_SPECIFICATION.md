# TechWeek '27: Motion Specification

Every animation on the site is listed here with its purpose, driver, properties, timing, tier behaviour and reduced-motion fallback. If a motion is not in this document, it does not ship. Additions go through the Emil decision framework (§1) and are recorded here first.

Related: [ARCHITECTURE.md §6](ARCHITECTURE.md#6-3d-architecture) (scene engine), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) (tokens).

---

## 1. Decision framework (applied to every item)

From `emil-design-eng`, in order:

1. **Should it animate?** Anything seen tens of times per visit, or triggered from the keyboard, gets no animation or the minimum.
2. **Purpose.** Spatial consistency, state indication, explanation, feedback, or preventing a jarring change. "It looks cool" is valid only for rare, cinematic, user-driven moments (§2, class A).
3. **Easing.** Entering or exiting: ease-out. Moving on screen: ease-in-out. Hover and colour: ease. Constant motion: linear. Never ease-in for UI.
4. **Duration.** UI under 300ms. Exits faster than entrances.
5. **Performance.** `transform` and `opacity` only (plus `filter` and `clip-path` where tested). No `transition: all`. No React state per frame (animation-performance).
6. **Reduced motion.** Fewer and gentler, not nothing: keep opacity and colour that aid comprehension, remove movement.

## 2. Motion classes

| Class | What | Who controls time | Rules |
| --- | --- | --- | --- |
| **A. Cinematic** | Hero pull-back, galaxy camera flight, planet approaches | The user's scroll (scrubbed) | Full tier only. Never autoplays travel. Never blocks content. |
| **B. Orchestrated moment** | Canvas fade-in over the hero still | Plays once when the scene is ready | One per page at most (frontend-design, Hallmark). Content is visible before and during it. |
| **C. UI feedback** | Press, hover, menus, dialogs, form states | Fixed short durations | Emil rules strictly: 300ms or less, interruptible CSS transitions |
| **D. Ambient** | Planet rotation, cloud drift, stars, engine glow, aurora | Loops | Slow, subtle, pausable (WCAG 2.2.2), off when hidden or off-screen |

## 3. Tokens

### 3.1 CSS (`app/styles/tokens.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--duration-press` | 160ms | Button scale on press |
| `--duration-fast` | 150ms | Hover colour, icon rotation (existing) |
| `--duration-ui` | 200ms | Background changes, small state changes (existing) |
| `--duration-menu-in` / `-out` | 220ms / 160ms | Mobile menu |
| `--duration-dialog-in` / `-out` | 240ms / 180ms | Dialogs |
| `--duration-route` | 200ms | View transition crossfade |
| `--duration-canvas-fade` | 700ms | Class B |
| `--ease-out` | `cubic-bezier(.23, 1, .32, 1)` | Entrances, feedback (existing) |
| `--ease-in-out` | `cubic-bezier(.77, 0, .175, 1)` | On-screen movement, programmatic scroll (existing) |
| `--ease-drawer` | `cubic-bezier(.32, .72, 0, 1)` | Mobile menu sheet |
| `--ease-cinematic` | `cubic-bezier(.65, 0, .35, 1)` | Camera interpolation along the flight path |

### 3.2 GSAP (`lib/motion/gsap.ts`)

Registered once, client-only: `ScrollTrigger`, `ScrollToPlugin`, `CustomEase`. Custom eases mirror the CSS tokens: `tw.out`, `tw.inOut`, `tw.cinematic`. Durations are imported from `lib/motion/tokens.ts`, which mirrors the CSS (a unit test checks parity).

## 4. Home: Planet Arrival hero

### 4.1 First paint and Class B fade-in

| Step | Static tier | Lite tier | Full tier |
| --- | --- | --- | --- |
| First paint | Hero still + text, fully visible | Same | Same (the still is the LCP) |
| Text entrance | None | None | None. Hero text is never hidden for an entrance (Hallmark: visible without scripting; protects LCP). |
| Scene ready | n/a | n/a | Canvas renders its first frame at `opacity: 0`, then crossfades to 1 over 700ms `--ease-out`. The first frame matches the still's camera, so the swap is invisible except that the scene begins to move. |
| Repeat visits in a session | n/a | n/a | Same fade (it only hides the swap; it is not a show) |

### 4.2 Ambient (Class D), full tier

| Element | Motion | Rate |
| --- | --- | --- |
| Origin surface bands | Differential drift (latitude-dependent UV offset) | About 1 band-width per 90s at the equator |
| Origin vortex | Slow rotation | 1 turn per 120s |
| Clouds | Rotation faster than the surface | 1.15 x the surface rate |
| Starfield | Three depth layers, imperceptible drift | Under 1px/s on the nearest layer |
| Spacecraft | Glides along a shallow arc toward the limb; engine glow pulses | Arc traversal about 40s, then a seamless reset behind the limb; pulse on a 2.4s sine |
| Camera breathing | ±0.25 degree yaw | 24s sine period |
| Pointer parallax | Camera offset toward the pointer, damped (`MathUtils.damp`, lambda 2.5) | Max 0.4 degrees. Fine pointer only. Decorative, so it uses spring-like damping, not direct mapping (Emil). |

Lite and static tiers: none. The still is still. The lite tier may apply a CSS star twinkle at very low amplitude, under the same pause rules.

### 4.3 Hero to galaxy (Class A), full tier

ScrollTrigger on the hero section: `start: 'top top'`, `end: 'bottom top'`, `scrub: 0.6`. It writes `store.heroProgress`. The scrub value smooths without hijacking.

| heroProgress | Camera | Spacecraft | Hero text |
| --- | --- | --- | --- |
| 0 to 0.4 | Dolly back about 35% along the path, slight upward tilt | Accelerates along its arc | Opacity 1 to 0, `translateY(0 to -24px)` |
| 0.4 to 1 | Continues pulling back until Origin occupies about 30% of the frame; the other four worlds rise into view as small lit discs | Exits the frame toward Nexus, leading the eye | Gone (removed from pointer events; remains in DOM order) |

Lite tier: the hero still scrolls away normally. The galaxy section begins with its own still.

## 5. Galaxy expedition (Class A)

### 5.1 Structure (full tier)

- The section is pinned with `pin: true`, `start: 'top top'`, `end: '+=550%'` (five stations at 110% of viewport each), `scrub: 0.6`, `anticipatePin: 1`. It writes `store.galaxyProgress`.
- Each station occupies one fifth of the progress:

| Station segment | Camera | DOM chapter |
| --- | --- | --- |
| 0 to 0.30 (approach) | Travels along the spline toward the station frame, `tw.cinematic` reparametrised | Opacity 0 to 1, `translateY(24px to 0)` over the last 40% of the approach |
| 0.30 to 0.70 (hold) | Settles into the station frame with a slow orbit of 4 degrees | Fully visible and interactive |
| 0.70 to 1.00 (depart) | Leaves toward the next station | Opacity 1 to 0, `translateY(0 to -16px)` over the first 40% of the departure (exit faster than entry) |

- The station index changes at the midpoint of each departure, and this updates the day rail (§5.3).
- Planet framing per station follows CREATIVE_DIRECTION §6. The camera path is a `CatmullRomCurve3` through authored control points, sampled by arc length (`getPointAt`) so speed stays even.
- No scroll snapping by default. A `directional` snap to hold centres may be trialled behind a flag in Phase 5 and adopted only if trackpad and keyboard testing shows no fighting.

### 5.2 Lite and static tiers

- No pinning. Chapters are normal stacked sections, each with its station still.
- Lite: where `animation-timeline: view()` is supported, the still scales from 1.04 to 1 and fades from 0.6 to 1 opacity across its entry range. This is pure CSS, off the main thread, inside `@supports` and `@media (prefers-reduced-motion: no-preference)`. Otherwise, nothing animates.
- Static: no animation at all. Chapters are simply present.

### 5.3 Day rail and direct day navigation

The day rail is the direct navigation the approved brief requires. It works in every tier.

| Input | Behaviour |
| --- | --- |
| Pointer click on a rail node | `gsap.to(window, { scrollTo: holdCentre(station), duration, ease: 'tw.inOut', autoKill: true })`, where `duration = clamp(0.6 + 0.12 x stationDistance, 0.6, 1.2)` seconds. User scroll input interrupts it (`autoKill`). |
| Keyboard activation (Enter or Space on the link) | **Instant jump**, no animation (Emil: never animate keyboard-initiated actions) |
| Reduced motion or paused | Instant jump |
| Lite or static tier | Native anchor navigation to `#day-{id}` (instant; global smooth scrolling is not set) |
| After arrival | Focus moves to the chapter heading (`tabindex="-1"`, `focus({ preventScroll: true })`); `history.replaceState` sets `#day-{id}`; `day_navigated` is captured |
| Active state | The active node shows the gold bracket and `aria-current="true"`. The bracket crossfades in 200ms (opacity). It does not slide. |

**Focus and pinning.** When keyboard focus enters a chapter that is not the active station (for example by Tab), a `focusin` handler jumps the scroll instantly to that station's hold centre. Inactive chapters are never `inert`, so the tab order through all five days stays intact.

### 5.4 Ambient per planet (full tier, Class D)

| Planet | Ambient |
| --- | --- |
| Origin | Band drift, vortex rotation (as in the hero) |
| Nexus | Cloud drift; night-side lights twinkle at about 3% intensity variance |
| Forge | Fissure emissive breathes from 0.75 to 1.0 on an 8s sine |
| Aurora | Curtains sway with noise advected at a low rate |
| Zenith | Ring edge shimmer through noise on ring opacity at the outer band |

Only the current and next station animate (LOD rule). Others are frozen.

## 6. UI feedback (Class C)

All CSS transitions with exact properties. Hover effects sit under `@media (hover: hover) and (pointer: fine)`.

| Element | Trigger | Properties | Duration and ease | Notes |
| --- | --- | --- | --- | --- |
| Buttons | `:active` | `transform: scale(0.97)` | 160ms `--ease-out` | No press scale while `:focus-visible:active` from the keyboard (existing rule kept) |
| Primary button | hover | `background-color` | 200ms ease | |
| Text action | hover, focus | `text-decoration-color` | 150ms ease | Focus ring appears instantly |
| Mobile menu | open / close | `opacity`, `transform: translateY(-8px to 0)` | 220ms `--ease-drawer` in, 160ms `--ease-out` out | `@starting-style` + `transition-behavior: allow-discrete` on `<dialog>` and `::backdrop` |
| Dialog | open / close | `opacity`, `transform: scale(0.98 to 1)`, centred origin | 240ms in, 180ms out, `--ease-out` | Modals keep a centre origin (Emil) |
| Backdrop | open / close | `opacity` | Matches the dialog | Blur fixed at 6px, not animated |
| FAQ disclosure | toggle | Plus icon `transform: rotate(45deg)` | 150ms `--ease-out` | Content height is not animated |
| Day rail bracket | station change | `opacity` | 200ms ease | |
| Form field error | appears | `opacity` 0 to 1 | 150ms ease | No shake |
| Submit button loading | pending | Spinner `transform: rotate` | 700ms linear loop | A fast spinner feels faster (Emil) |
| Receipt | appears | `opacity`, `translateY(8px to 0)` | 240ms `--ease-out` | Focus moves to the heading immediately; animation never delays it |
| Status readout change | state change | `opacity` crossfade | 150ms | |
| Upload progress | progress | `transform: scaleX()` on the bar | Tied to real progress events | No background track (Taste 9.F) |
| Toasts | n/a | n/a | n/a | Not used; feedback is inline |

## 7. Route transitions

React `<ViewTransition>` on route content: a root crossfade at 200ms ease. Reduced motion: `::view-transition-*` animation set to `none`. No shared-element morph in v1 (the WebGL planet cannot be a DOM shared element; faking it adds risk for little gain).

## 8. HackNSUT 24-hour dial

| State | Motion |
| --- | --- |
| Static (no confirmed `launchAt`) | None |
| Countdown | Numerals update each second with no tween (tabular numerals prevent jitter). The segment for the current hour fills by `opacity`. |
| Live | The elapsed segment fills by `transform: rotate` on a mask, updated once per minute. No continuous sweep. |
| Reduced motion or paused | Numerals still update (information, not motion); segment changes are instant |

The dial never simulates a countdown that is not tied to a confirmed time.

## 9. Pausing and reduced motion

Two independent controls, combined:

1. **System:** `prefers-reduced-motion: reduce`.
2. **Site:** the "Pause motion" toggle (footer and galaxy section). It sets `data-motion="paused"` on `<html>` and persists in `localStorage` (guarded with try/catch). It is required by WCAG 2.2.2 for ambient loops longer than 5 seconds.

| Behaviour | Normal | Paused (toggle) | Reduced motion |
| --- | --- | --- | --- |
| Tier | As detected | Full stays full, but the canvas renders one frame per scroll change only (`frameloop: 'demand'`) | Forced `static` |
| Class A scroll scenes | Scrubbed | Scrubbed (the user drives it), ambient frozen | Not present (stacked chapters, stills) |
| Class B fade-in | 700ms | Instant | Not present |
| Class C UI | As specified | As specified | Opacity and colour only, 150ms or less; no translate or scale |
| Class D ambient | Running | Frozen | Not present |
| Programmatic scroll | Animated (pointer) | Instant | Instant |
| Route transitions | Crossfade | Crossfade | None |

CSS pattern:

```css
@media (prefers-reduced-motion: reduce) {
  :root { --motion-distance: 0px; }
  *, ::before, ::after { scroll-behavior: auto !important; }
}
:root[data-motion="paused"] .ambient { animation-play-state: paused; }
```

## 10. Implementation patterns

### 10.1 GSAP writes the store (client component)

```tsx
'use client';
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger } from '@/lib/motion/gsap';
import { sceneStore } from '@/scene/store';

export function GalaxyScroll({ children }: { readonly children: React.ReactNode }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    ScrollTrigger.create({
      trigger: scope.current,
      start: 'top top',
      end: '+=550%',
      pin: true,
      scrub: 0.6,
      onUpdate: self => sceneStore.setGalaxyProgress(self.progress), // mutable write, no React render
    });
  }, { scope });
  return <section ref={scope} aria-labelledby="galaxy-title">{children}</section>;
}
```

### 10.2 R3F reads the store

```tsx
useFrame((_, delta) => {
  const target = flightPath.cameraAt(sceneStore.state.galaxyProgress); // pure, no allocation (writes into a reused Vector3)
  camera.position.x = MathUtils.damp(camera.position.x, target.x, CAMERA_DAMPING, delta);
  // ...y, z, then lookAt a reused vector
});
```

### 10.3 Rules

- GSAP owns scroll and DOM timelines. R3F owns GL objects. No property is animated by two drivers.
- Every GSAP use goes through `useGSAP` with a `scope`, so React unmount and route `<Activity>` hide revert it.
- `ScrollTrigger.refresh()` after `document.fonts.ready` and after the station stills `decode()`. Use `ScrollTrigger.config({ ignoreMobileResize: true })`.
- No `window.addEventListener('scroll')` and no `window.scrollY` in React state (Taste 5.D).
- `will-change` only after a measured 1px shift or dropped frames, only on the animating element (animation-performance).
- Blur is never animated above 6px.

## 11. Motion QA checklist (per phase gate)

- [ ] Every shipped animation appears in this document with its numbers.
- [ ] DevTools Animations panel at 10% speed: no overlapping old and new states, correct transform origins.
- [ ] Performance trace of a full galaxy scroll on the reference laptop: no long tasks over 50ms during scroll; frame time p95 of 16.7ms or less at 60Hz.
- [ ] Same trace with 4x CPU throttle: the scene degrades (DPR or layers), no stalls.
- [ ] Reduced motion: no movement anywhere, all content reachable, day rail jumps instantly.
- [ ] Pause motion toggle freezes all Class D within one frame and persists across reloads.
- [ ] Keyboard-only pass: day rail jumps instantly, focus lands on chapter headings, no focus on invisible content.
- [ ] Hidden tab and off-screen canvas: GPU usage drops to near zero (frameloop `never`).
- [ ] Mobile lite on a mid-range Android: no pinned sections, scrolling stays at 60fps, no layout shift from stills.
- [ ] Review with fresh eyes the next day before the gate closes (Emil).
