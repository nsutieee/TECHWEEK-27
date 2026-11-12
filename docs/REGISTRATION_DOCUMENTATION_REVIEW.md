# Registration documentation review

Disposition: preserve the incumbent design system. Registration and privacy are ordinary Operate/Read extensions of Galactic Expedition. They reuse existing tokens and introduce no approved visual world or token-system change. Only this report was written; `DESIGN.md` and `.impeccable/design.json` remain unchanged.

Execution: a separate delegated documenter pass followed the shipped `reference/document.md` and documenter-role instructions; degraded inline-role substitution was not required.

## Evidence checked

- Authority and existing system: `PRODUCT.md`, `DESIGN.md`, `.impeccable/design.json`, `docs/design/registration.md`, `app/tokens.css` and the relevant rules in `app/globals.css`.
- Extension source: `components/RegistrationForm.tsx`, `RegistrationUpload.tsx`, `Turnstile.tsx`, `AnalyticsConsent.tsx`, `LiveLaunch.tsx`, `app/register/page.tsx` and `app/privacy/page.tsx`.
- Finish evidence: `docs/REGISTRATION_FINISH_REVIEW.md`. Its appended verdict clears the single event/consent error-association finding; the final `ship` disposition is scoped to that fix.
- All ten supplied captures in `.impeccable/review`: desktop/mobile pairs for `registration-closed`, `registration-form`, `privacy`, `registration-errors` and `registration-footer`. Desktop page images are 1440px wide; mobile page images are 320px wide. Footer images are cropped regions, not document-top or complete-page captures.

All 14 recorded frontmatter palette entries match `app/tokens.css`. The sidecar parses with `schemaVersion: 2`. No live panel, browser, server, new capture or test suite was run during this documentation pass.

## Source and capture comparison

The closed registration captures retain the original white/cyan logo, deep navy field, warm paper type and gold action. The desktop two-column layout becomes a readable single sequence on mobile, with exploration and privacy links intact. The source keeps the public form behind `registrationIsOpen()`; these closed captures do not establish an active registration service.

Registration and privacy titles use the existing Barlow Condensed face; reading text and controls use DM Sans. Fields have square corners, the existing surface fill and strong-line outline. Their gold keyboard focus uses the incumbent focus language with a context-specific offset. These are component applications of existing primitives, not new token values or global typography rules.

The form captures explicitly disclose a fictional development fixture and simulated verification. Visible labels, optional-institution wording, event rules and consent remain readable at the supplied widths. The error captures retain entered values and show a focused event select with readable event and consent explanations. Current TSX supplies conditional `aria-describedby` references to stable error IDs, retains `event-rules`, and exposes `aria-invalid` on the event and consent controls. Screenshot legibility and source associations were checked; screen-reader output was not independently exercised here.

Source inspection shows the pending fieldset prevents duplicate interaction, success focuses the recorded-registration heading, and the reference is presented in existing monospace/gold styling with wrapping. Confirmation email is described as queued. Optional-upload failure preserves the recorded-registration message, verification failure provides connection/reload guidance, and optional analytics remains separately configurable and consent-gated. These states were inspected in source; no supplied capture proves a live provider transaction, successful upload, analytics delivery or configured launch.

Privacy captures preserve the narrow reading measure, spacing and native scrolling. They label the notice as preparatory and leave retention/contact commitments pending organiser confirmation. Footer crops show the original logo, existing credit and readable registration/privacy links, stacked on mobile. No new imagery or icon family is introduced by these surfaces.

## Five-line system summary

Palette: unchanged white/cyan identity, navy surfaces, warm paper text, muted supporting text and gold actions/focus.

Type: existing Barlow Condensed display, DM Sans reading/control text and Space Mono references/time data.

Layout: existing capped container/gutters, responsive registration columns, narrow privacy reading measure and square fields/actions.

Named rules: Identity, Event Name and Tonal Surface remain the incumbent rules; no new named rule is established.

Behavior: native labelled controls, associated field errors, retained input, visible focus, immediate reduced-motion handling and truthful gated states.

## Existing documentation drift preserved

`DESIGN.md` still says disabled buttons use half opacity, and the sidecar's gold-button preview retains that former treatment. Current CSS instead uses full opacity, existing surface/muted roles and a `not-allowed` cursor. This improves state distinction without adding a token; the stale description is recorded rather than canonized or silently refreshed.

The previously noted sidecar omission of keyboard-focus transition suppression also remains. Static previews do not yet represent the new form/consent/upload components. This report does not turn those omissions, incidental labels or development fixture styling into new design-system rules. The explicit preservation boundary takes precedence over regenerating the system files for this ordinary extension.

## Verification limits

This is a source/capture documentation comparison, not a backend security audit, privacy-policy approval, registration activation, live-provider verification or complete-site visual review. The caller's automated test/build results are not independently rerun here; final suite status belongs to the main verification handoff. Credentials and published event rules remain required before opening registration.

No concept-seed, QUALITY BAR card or approved raster composition was supplied. No comp fidelity or full Impeccable protocol certification is claimed.

Preserved file checksums: `DESIGN.md` SHA-256 `f113d891f2edef9ef45a44f59733bf95d847a738ddd4f0547fae8e574e74362f`; `.impeccable/design.json` SHA-256 `9ec19d7864b9c7b2bdc7a914fa4104e4130c9edb9d7fe0eaffa8e4bb5d5d7e88`.


## Superseding update: approved shared disabled-state correction

The preservation statements and checksums above describe the initial documentation pass. They are historical, not the final state after this explicitly authorized follow-up. The batch's Hallmark Floor finding required a deliberate shared disabled-state correction; its canonical description is now synchronized without changing the visual world or token primitives.

`DESIGN.md` now describes full opacity, existing surface fill, muted text and the `not-allowed` cursor. The sidecar's Gold action preview now uses `opacity:1; background:var(--color-surface); color:var(--color-muted); cursor:not-allowed` for its disabled selector. These are the only canonical content changes. All frontmatter tokens, narrative, remaining component previews and unrelated CSS states are preserved, including the pre-existing focus-transition preview omission. No source/CSS file, asset or capture was changed.

Validation command actually run: a PowerShell here-string piped to `python -`, using PyYAML, `json`, regex assertions and `hashlib`. It parsed YAML/frontmatter and JSON; checked supported frontmatter groups, component properties, token references and eight canonical sections; verified schemaVersion 2 and supported sidecar/component keys; asserted unchanged frontmatter and exactly one changed component CSS field; compared the disabled declaration with current `app/globals.css`; and confirmed that the unrelated focus-preview rule remains unchanged. All assertions passed. No browser, build, live provider or new capture was invoked for this documentation-only correction.

Final checksums after this superseding update:

- `DESIGN.md` SHA-256 `13da8f40664982a8002c3be50cedb8854d9a7bb95aa3e750ec7929ff716a061c`.
- `.impeccable/design.json` SHA-256 `d9d9924e5c5fbc5fd21702227a0408ba4930fc44f82e9beb437703f2349582c7`.
