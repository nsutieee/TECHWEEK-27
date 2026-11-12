import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { eq } from 'drizzle-orm';
import * as schema from '../../lib/db/schema';
import { createStore } from '../../lib/registration/store';
import { createRegistrationService, hash, secretMatches } from '../../lib/registration/service';
import { registrationSchema, uploadSchema } from '../../lib/registration/contract';
import { processDeliveries } from '../../lib/registration/delivery';
import { MemoryRateLimiter } from '../../lib/server/rate-limit';
import { enforceOrigin, parseBody } from '../../lib/server/http';
import { turnstileVerifier } from '../../lib/server/providers/turnstile';
import { sheetUpdate } from '../../lib/server/providers/sheets';
import { sendConfirmation } from '../../lib/server/providers/brevo';
import { uploadPolicy } from '../../lib/server/providers/s3';
import { createUploadAccess } from '../../lib/server/upload-access';
import { withDeadline } from '../../lib/server/deadline';
import { siteConfig } from '../../lib/site-config';

/** Fails the test with a clear message instead of an implicit undefined access (noUncheckedIndexedAccess). */
function present<T>(value: T | undefined, label: string): T {
  assert.ok(value !== undefined, `expected ${label}`);
  return value;
}

const client = new PGlite();
const database = drizzle(client, { schema });
const store = createStore(database);
const secret = 'test-only-secret-at-least-32-characters';
const input = registrationSchema.parse({ name: 'Asha Sharma', email: 'asha@example.test', institution: '=1+1', eventId: 'demo-event', consent: true, turnstileToken: 'test-only' });
const register = createRegistrationService(store, async () => true, secret);

before(async () => { await migrate(database, { migrationsFolder: 'drizzle' }); });
beforeEach(async () => { await client.exec('TRUNCATE delivery_jobs, registration_uploads, registrations RESTART IDENTITY CASCADE'); });
after(async () => { await client.close(); });

test('shared contract accepts international names and rejects unexpected fields or missing consent', () => {
  assert.equal(registrationSchema.parse({ ...input, name: 'अंतरिक्ष अन्वेषक' }).name, 'अंतरिक्ष अन्वेषक');
  assert.equal(registrationSchema.parse({ ...input, email: ' ASHA@EXAMPLE.TEST ' }).email, 'asha@example.test');
  for (const invalid of [{ ...input, consent: false }, { ...input, name: 'a\nb' }, { ...input, admin: true }, { ...input, email: 'bad-address' }]) assert.equal(registrationSchema.safeParse(invalid).success, false);
  assert.equal(uploadSchema.safeParse({ contentType: 'image/svg+xml', size: 50 }).success, false);
  assert.equal(uploadSchema.safeParse({ contentType: 'application/pdf', size: 6 * 1024 * 1024 }).success, false);
});

test('migration and repository save registration and both jobs atomically', async () => {
  const result = await register(input, randomUUID(), true);
  assert.equal(result.created, true);
  const records = await database.select().from(schema.registrations);
  const jobs = await database.select().from(schema.deliveryJobs);
  assert.equal(records.length, 1);
  const record = present(records[0], 'one registration');
  assert.equal(record.sheetRow, 2);
  assert.equal(jobs.length, 2);
  assert.deepEqual(jobs.map(job => job.kind).sort(), ['email', 'sheets']);
  assert.equal(secretMatches(present(result.data.uploadToken, 'upload token'), record.uploadTokenHash), true);
  assert.equal(secretMatches('wrong-token', record.uploadTokenHash), false);
  assert.notEqual(record.uploadTokenHash, result.data.uploadToken);
});

test('exact retries return the original receipt without reusing a consumed CAPTCHA', async () => {
  let verified = 0;
  const service = createRegistrationService(store, async () => ++verified === 1, secret);
  const key = randomUUID();
  const first = await service(input, key, true);
  const retry = await service({ ...input, turnstileToken: 'already-consumed' }, key, true);
  assert.deepEqual(retry.data, first.data);
  assert.equal(retry.created, false);
  assert.equal(verified, 1);
  assert.equal((await database.select().from(schema.deliveryJobs)).length, 2);
  await assert.rejects(service({ ...input, name: 'Changed' }, key), { status: 409 });
});

test('concurrent duplicate requests produce one record and one pair of jobs', async () => {
  const key = randomUUID();
  const results = await Promise.all([register(input, key), register(input, key)]);
  assert.equal(results[0].data.id, results[1].data.id);
  assert.equal(results.filter(result => result.created).length, 1);
  assert.equal((await database.select().from(schema.deliveryJobs)).length, 2);
});

test('email/event uniqueness rejects duplicates while another published event can be saved', async () => {
  await register(input, randomUUID());
  await assert.rejects(register(input, randomUUID()), { status: 409 });
  await register({ ...input, eventId: 'another-event' }, randomUUID());
  assert.equal((await database.select().from(schema.registrations)).length, 2);
});

test('failed job insertion rolls back the authoritative registration', async () => {
  await client.exec("CREATE FUNCTION reject_test_job() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'test-only'; END $$; CREATE TRIGGER reject_test_job BEFORE INSERT ON delivery_jobs FOR EACH ROW EXECUTE FUNCTION reject_test_job();");
  try {
    await assert.rejects(register(input, randomUUID()));
    assert.equal((await database.select().from(schema.registrations)).length, 0);
  } finally { await client.exec('DROP TRIGGER reject_test_job ON delivery_jobs; DROP FUNCTION reject_test_job();'); }
});

test('CAPTCHA rejection leaves no registration or delivery side effects', async () => {
  const service = createRegistrationService(store, async () => false, secret);
  await assert.rejects(service(input, randomUUID()), { status: 422, code: 'captcha_failed' });
  assert.equal((await database.select().from(schema.registrations)).length, 0);
});

test('provider failure preserves the registration and retries only the failed delivery', async () => {
  await register(input, randomUUID());
  let emails = 0, sheets = 0;
  const first = await processDeliveries(store, { email: async () => { emails++; throw new Error('test outage'); }, sheets: async () => { sheets++; } });
  assert.deepEqual(first, { claimed: 2, completed: 1, failed: 1 });
  assert.equal((await database.select().from(schema.registrations)).length, 1);
  assert.equal((await store.claimJobs()).length, 0);
  await database.update(schema.deliveryJobs).set({ nextAttemptAt: new Date(0) }).where(eq(schema.deliveryJobs.kind, 'email'));
  const retry = await processDeliveries(store, { email: async () => { emails++; }, sheets: async () => { sheets++; } });
  assert.deepEqual(retry, { claimed: 1, completed: 1, failed: 0 });
  assert.equal(emails, 2);
  assert.equal(sheets, 1);
});

test('active leases prevent concurrent claiming and stale workers cannot finish another lease', async () => {
  await register(input, randomUUID());
  const now = new Date(Date.now() + 1000);
  const jobs = await store.claimJobs(now);
  assert.equal(jobs.length, 2);
  assert.equal((await store.claimJobs(now)).length, 0);
  const reclaimed = await store.claimJobs(new Date(now.getTime() + 6 * 60_000));
  assert.equal(reclaimed.length, 2);
  const firstJob = present(jobs[0], 'a claimed job');
  await store.finishJob(firstJob, true);
  const [stillLeased] = await database.select().from(schema.deliveryJobs).where(eq(schema.deliveryJobs.id, firstJob.id));
  assert.equal(present(stillLeased, 'the reclaimed job').completedAt, null);
  assert.notEqual(stillLeased?.leaseToken, firstJob.leaseToken);
});

test('failed jobs stop retrying after the fifth finished attempt', async () => {
  await register(input, randomUUID());
  for (let attempt = 1; attempt <= 5; attempt++) {
    const jobs = await store.claimJobs(new Date(Date.now() + attempt * 61 * 60_000));
    assert.equal(jobs.length, 2);
    for (const job of jobs) await store.finishJob(job, false, new Date(0));
  }
  assert.equal((await store.claimJobs(new Date(Date.now() + 24 * 60 * 60_000))).length, 0);
});

test('CAPTCHA requires a successful provider response, the configured hostname and action', async () => {
  for (const body of [{ success: false }, { success: true, hostname: 'evil.test', action: 'registration' }, { success: true, hostname: 'techweek.example.test', action: 'another-action' }]) {
    const verify = turnstileVerifier('test-secret', 'https://techweek.example.test', async () => Response.json(body));
    assert.equal(await verify('test-token'), false);
  }
  assert.equal(await turnstileVerifier('test-secret', 'https://techweek.example.test', async () => Response.json({ success: true, hostname: 'techweek.example.test', action: 'registration' }))('test-token'), true);
});

test('rate limiter rejects bursts and bounded-map exhaustion without growing forever', () => {
  const limiter = new MemoryRateLimiter(1);
  limiter.check('first', 1, 0);
  assert.throws(() => limiter.check('first', 1, 1), { status: 429 });
  assert.throws(() => limiter.check('second', 1, 1), { status: 429 });
  assert.doesNotThrow(() => limiter.check('second', 1, 60_001));
});

test('origin and streamed request limits reject cross-origin and oversized submissions', async () => {
  assert.throws(() => enforceOrigin(new Request('https://techweek.test', { headers: { origin: 'https://evil.test' } }), 'https://techweek.test'), { status: 403 });
  await assert.rejects(parseBody(new Request('https://techweek.test', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...input, name: 'a'.repeat(17_000) }) }), registrationSchema), { status: 413 });
});

test('provider payloads use deterministic RAW sheet rows and plain-text email', async () => {
  const receipt = await register(input, randomUUID());
  const record = (await store.findById(receipt.data.id))!;
  const first = sheetUpdate(record, 'Test event', 'sheet-test', 'Registrations');
  assert.deepEqual(sheetUpdate(record, 'Test event', 'sheet-test', 'Registrations'), first);
  assert.match(first.url, /valueInputOption=RAW/);
  assert.equal(first.body.values[0]?.[6], '=1+1');
  let calls = 0;
  await sendConfirmation(record, 'Test event', { key: 'test-key', sender: 'events@example.test' }, async (_url, options) => {
    const body = JSON.parse(String(options?.body));
    assert.equal(body.htmlContent, undefined);
    assert.equal(body.headers.idempotencyKey, `techweek-${record.id}`);
    calls++;
    return Response.json({ messageId: 'test-message' }, { status: 201 });
  });
  assert.equal(calls, 1);
});

test('signed upload policy scopes key, exact size, MIME and short expiration', () => {
  const key = `registrations/${randomUUID()}/${randomUUID()}.pdf`;
  const policy = uploadPolicy(key, 500);
  assert.equal(policy.Key, key);
  assert.equal(policy.Expires, 120);
  assert.deepEqual(policy.Conditions[0], ['content-length-range', 500, 500]);
  assert.equal(policy.Fields['Content-Type'], 'application/pdf');
  assert.equal(policy.Fields.success_action_status, '204');
  assert.equal(hash('test').length, 64);
});

test('stalled provider authentication fails within its deadline and does not block the next job', async () => {
  await register(input, randomUUID());
  let synced = false;
  const result = await processDeliveries(store, {
    email: () => withDeadline(new Promise<void>(() => {}), 10),
    sheets: async () => { synced = true; },
  });
  assert.deepEqual(result, { claimed: 2, completed: 1, failed: 1 });
  assert.equal(synced, true);
});

test('crashed workers cannot claim an exhausted job indefinitely', async () => {
  await register(input, randomUUID());
  const start = Date.now() + 1000;
  for (let attempt = 0; attempt < 5; attempt++) assert.equal((await store.claimJobs(new Date(start + attempt * 6 * 60_000))).length, 2);
  assert.equal((await store.claimJobs(new Date(start + 6 * 6 * 60_000))).length, 0);
  const jobs = await database.select().from(schema.deliveryJobs);
  assert.equal(jobs.every(job => job.attempts === 5 && job.failedAt !== null), true);
});

test('accepted upload capabilities remain valid after new registration admission closes', async () => {
  const result = await register(input, randomUUID(), true);
  assert.equal(siteConfig.registrationRequested, false);
  const access = createUploadAccess(() => ({ config: { NEXT_PUBLIC_SITE_URL: 'https://techweek.test' }, store }), [{ id: input.eventId, name: 'Fixture', rules: 'Fixture', optionalPdf: true }], new MemoryRateLimiter());
  const request = new Request('https://techweek.test', { headers: { origin: 'https://techweek.test', authorization: `Bearer ${result.data.uploadToken}` } });
  assert.equal((await access(request, result.data.id)).record.id, result.data.id);
});

test('invalid upload tokens do not consume the accepted participant capability allowance', async () => {
  const result = await register(input, randomUUID(), true);
  const access = createUploadAccess(() => ({ config: { NEXT_PUBLIC_SITE_URL: 'https://techweek.test' }, store }), [{ id: input.eventId, name: 'Fixture', rules: 'Fixture', optionalPdf: true }], new MemoryRateLimiter());
  for (let i = 0; i < 8; i++) await assert.rejects(access(new Request('https://techweek.test', { headers: { origin: 'https://techweek.test', authorization: 'Bearer invalid' } }), result.data.id), { status: 401 });
  assert.equal((await access(new Request('https://techweek.test', { headers: { origin: 'https://techweek.test', authorization: `Bearer ${result.data.uploadToken}` } }), result.data.id)).record.id, result.data.id);
});

test('an interrupted worker does not charge an attempt to a job it never started', async () => {
  await register(input, randomUUID());
  await assert.rejects(processDeliveries({ ...store, finishJob: async () => { throw new Error('Simulated database disconnection'); } }, { email: async () => {}, sheets: async () => {} }));
  const jobs = await database.select().from(schema.deliveryJobs);
  assert.deepEqual(jobs.map(job => job.attempts).sort(), [0, 1]);
});
