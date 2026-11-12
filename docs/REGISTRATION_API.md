# Registration API contract

Runtime authority: `lib/registration/contract.ts` (Zod). Browser and handlers share the same source; examples below do not define a separate schema. Server-only configuration controls admission; there is no mock-provider mode in production.

## POST /api/v1/registrations

Requires same-site Origin, application/json, a UUID Idempotency-Key header, a published event and Turnstile validation. Body limit: 16 KiB, enforced while reading the stream. No query/body personal-data lookup endpoint exists.

```json
{"name":"Example Participant","email":"participant@example.test","institution":"Example institution","eventId":"published-event-id","consent":true,"turnstileToken":"one-use-widget-token"}
```

Name is 1–100 single-line characters; email is trimmed/normalised, at most 254 characters; institution is optional and at most 160 single-line characters. Unknown fields and false/missing consent are rejected. HackNSUT team registration is not represented by this individual event contract.

Created response 201: `{"data":{"id":"UUID"}}`. Exact retries with the same key and normalised data return 200 with the original reference, without consuming another CAPTCHA or inserting jobs. Changed data under the same key, or duplicate email/event under a fresh key, returns generic 409. After ambiguous network failure, the form retains the key/data in memory for a safe retry. It does not persist personal details on the device; reloading after a lost response requires keeping a known reference or organiser assistance rather than exposing an email lookup.

For events accepting optional PDFs, the receipt additionally contains an uploadToken and uploadExpiresAt. These are bearer capabilities returned only to that registration request, held in page memory, never placed in links/analytics. Receipt IDs alone grant no upload access.

Errors: `{ "error": { "code": "...", "message": "...", "fields": { "name": "..." } } }`; fields appear only where useful. Closed/unconfigured 503, invalid request 400/415/422, wrong Origin 403, burst limit 429 with Retry-After, capability/auth failure 401/403, provider/storage outage generic 503. Responses are no-store and contain no SQL/provider bodies or submitted personal information in error messages.

## Uploads

POST `/api/v1/registrations/:id/uploads` requires the same Origin and `Authorization: Bearer <uploadToken>`. JSON: `{ "contentType": "application/pdf", "size": 1024 }`. Response data: generated key, bucket POST URL, fields and expiresIn. Send these fields and the file directly to the bucket. No public ACL or arbitrary filename/path is accepted.

Then POST `/api/v1/registrations/:id/uploads/complete` with the same bearer token and `{ "key": "returned-key" }`. Only a key reserved for that registration can complete, after server HEAD verification. The optional attachment cannot turn a failed registration into a successful one; upload errors leave the accepted registration intact.

## Delivery and health

POST `/api/internal/deliveries` requires the scheduler's independent bearer secret, processes at most two due jobs and returns aggregate claimed/completed/failed counts. GET `/api/health` reports liveness only. Neither returns participant rows. Deployment/retry/retention procedures: `DEPLOYMENT.md`.
