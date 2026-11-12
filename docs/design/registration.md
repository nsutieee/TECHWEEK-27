# Registration and privacy surfaces

Modes: registration **Operate**, privacy **Read**. This is an extension of the existing TechWeek visual system. Preserve the original white/cyan logo, deep navy field, warm paper text, gold actions, local DM Sans/Barlow and the existing container/gutter tokens. No replacement visual world or separate theme was approved.

The first registration viewport identifies TechWeek and explains what to do next. Closed state clearly says registration is not open and returns visitors to exploration. Open state, once configured, contains an individual-event form with published rules, explicit consent, CAPTCHA and a server-issued reference. Do not present a saved flight plan as a registration, or a fictional fixture as a published event. Form errors retain entered details and focus the first invalid field; descriptions connect controls to their specific errors. Pending state prevents duplicate submissions. Optional attachments occur only after database acceptance.

Privacy is explicitly preparatory until policy review: describe the implemented service purposes, avoid invented retention/contact commitments, and keep those as required opening configuration. Optional analytics consent remains independent of event participation and is absent when unconfigured.

No new decorative imagery, icon family, type token or colour is required. Inputs, select and checkbox retain native semantics with visible focus. Narrow layouts stack the two registration columns and wrap long references. Reduced motion remains immediate. The dev fixture uses synthetic data and verification, is not linked as a public registration opportunity, and returns 404 in production.

Evidence: screenshots under `.impeccable/review/registration-*` and `privacy-*`; tests in `tests/registration.spec.ts`; source/finish disposition in `docs/REGISTRATION_FINISH_REVIEW.md`. No approved raster comp or full protocol certification is claimed.
