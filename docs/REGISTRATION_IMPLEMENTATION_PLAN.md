# Registration and launch implementation

The visitor site is implemented. This slice completes the locally buildable registration/services portion of phases 6–8. Live activation remains an operator step because no event rules, domain or provider credentials were supplied.

## Proposed contract

Use individual event registrations: full name, email, optional institution, published event ID, required consent and Turnstile token. This is a proposed minimal model, not approved festival policy. HackNSUT crews remain on its separate site. `lib/registration/contract.ts` is the shared runtime/type authority; the public event catalogue is `lib/site-config.ts`, empty by default. No registration opens until rules/privacy are reviewed and infrastructure configuration is complete.

## Implementation order

1. Shared Zod contract, configuration and request protections; closed-by-default public route.
2. Drizzle schema/migration and transactional registration/outbox repository. Unique email/event and idempotency keys; no personal-data lookup API.
3. Cloudflare validation, private S3 presigned POST, Brevo HTTP and deterministic Google Sheets row writes. Test provider failures locally without sending mail or writing external accounts.
4. Accessible registration TSX, optional analytics consent, configuration-based HackNSUT handoff and real launch countdown without inventing timestamps.
5. Tests for concurrency, duplicates, validation, durable job failures, retry leases, upload scope and closed deployment. Add deployment/migration/recovery runbooks and CI.
6. Production build, strict typecheck, purpose-matched server/browser checks, security/dependency scan, bounded desktop/mobile review and smoke checks.

## Decisions

- Registration plus both delivery jobs commit together. Provider outages never erase an accepted registration.
- Worker jobs use leases and bounded retries; Google Sheets overwrites an allocated row with RAW values so replay cannot append duplicates or execute formulas. Email uses provider idempotency, but uncertain delivery is not an exactly-once guarantee.
- CAPTCHA success, action and hostname must match. No development bypass is shipped.
- In-memory rate limiting is deliberately instance-local, bounded and backed by CAPTCHA/database uniqueness. A trusted edge header must be explicitly configured before using forwarded client addresses.
- Uploads are optional, private, PDF-only and disabled unless enabled for a published event. Signing uses an expiring registration-scoped bearer capability, generated keys and a strict size policy. Files are not public or treated as verified documents.
- Secrets stay server-only; service adapters run on Node. No providers are called during builds/tests. Default registration remains closed and makes no false success claim.
- Existing 2023 Firebase static hosting files do not deploy this Next server. Preserve them as legacy references and supply a modern Node/container launch path.

## External completion prerequisites

Confirmed programme/eligibility/consent/retention wording, public domain, provisioned database and migration, provider credentials, private bucket/CORS/IAM, verified email sender, dedicated Sheets tab and authenticated job scheduler. Actual publication and live external tests cannot be certified without these inputs.

## Execution outcome

All six local implementation/check steps are complete: shared contract/configuration, actual Drizzle migration/repository, provider adapters, TSX form/receipt/privacy and optional analytics, meaningful failure tests, CI/runbooks and final production artifact smoke. `REGISTRATION_VERIFICATION.md` records 20 server tests, 26 browser tests, clean lint/types/build/audit and the actual scoped independent review results. The conditions above remain external activation work, not completed facts. `PLAN_STATUS.md` is the current phase ledger.
