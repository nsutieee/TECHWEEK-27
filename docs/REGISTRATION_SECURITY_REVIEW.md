# Backend review and fixes

The independent ECC database/security reviewer inspected the schema/migration, repository/service, provider adapters, request guards and supplied server tests. It did not mutate files, query Neon or call providers.

| Finding | Resolution | Evidence |
| --- | --- | --- |
| OAuth token acquisition could stall while later jobs already consumed attempts | Bound authentication and transport to 8s; claim one job immediately before running; at most two per invocation | Stalled-provider continuation and interrupted-worker regressions |
| Closing new registration also invalidated accepted upload capabilities | Separate admission runtime from service availability | Valid capability test with the new-registration gate closed |
| Invalid bearer tokens could consume a participant's upload quota | Keep client limit early; charge per-record quota only after capability and event validation | Invalid-token burst followed by valid capability test |
| Deterministic Sheets rows do not automatically expand grid capacity | Dedicated tab capacity, sequence-gap allowance and max(sheet_row) monitoring are explicit deployment prerequisites | `DEPLOYMENT.md`, Sheets section |

The reviewer scored all three original code defects **resolved** after inspecting their fixes and regression tests. That verdict is limited to those fixes, not a new full audit. It found the inspected transaction/uniqueness/body-bound/object-key/constant-time checks coherent; live credentials, provider permissions and deployment security remain operator verification steps.

Additional implementation safeguards: private scoped uploads, no arbitrary public object URL, token expiry, no personal-data query endpoint, no-store responses, explicit same-origin check, server-only imports, no credential bypass, bounded local rate-limit storage, per-query timeouts and atomic outbox creation. Local tests use actual PostgreSQL via PGlite and HTTP stubs; they do not prove live Neon/Cloudflare/AWS/Brevo/Google account permissions.

The npm audit after compatibility overrides returned zero vulnerabilities. TypeScript 7 binary / TypeScript 6 API compatibility and targeted development dependency overrides are documented in `DEPLOYMENT.md`. They are validated through lint, strict types, migration generation and builds rather than an automatic major-version downgrade.
