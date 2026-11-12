import 'server-only';
import { and, eq, gte, isNull, lt, lte, or } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { randomUUID } from 'node:crypto';
import * as schema from '../db/schema';
import type { RegistrationRecord, DeliveryJob } from '../db/schema';

export class RegistrationConflict extends Error {}
export type NewRegistration = typeof schema.registrations.$inferInsert;
export function createStore(database: PgDatabase<PgQueryResultHKT, typeof schema>) {
  return {
    async findByKey(key: string) {
      return (await database.select().from(schema.registrations).where(eq(schema.registrations.idempotencyKey, key)).limit(1))[0];
    },
    async findById(id: string) {
      return (await database.select().from(schema.registrations).where(eq(schema.registrations.id, id)).limit(1))[0];
    },
    async create(input: NewRegistration): Promise<{ record: RegistrationRecord; created: boolean }> {
      return database.transaction(async tx => {
        const [record] = await tx.insert(schema.registrations).values(input).onConflictDoNothing().returning();
        if (record) {
          await tx.insert(schema.deliveryJobs).values(['email', 'sheets'].map(kind => ({ id: randomUUID(), registrationId: record.id, kind: kind as 'email' | 'sheets' })));
          return { record, created: true };
        }
        const [existing] = await tx.select().from(schema.registrations).where(eq(schema.registrations.idempotencyKey, input.idempotencyKey)).limit(1);
        if (!existing || existing.requestHash !== input.requestHash) throw new RegistrationConflict();
        return { record: existing, created: false };
      });
    },
    async claimJobs(now = new Date(), limit = 2): Promise<DeliveryJob[]> {
      return database.transaction(async tx => {
        await tx.update(schema.deliveryJobs).set({ failedAt: now, leaseUntil: null, leaseToken: null }).where(and(
          isNull(schema.deliveryJobs.completedAt), isNull(schema.deliveryJobs.failedAt), gte(schema.deliveryJobs.attempts, 5),
          or(isNull(schema.deliveryJobs.leaseUntil), lte(schema.deliveryJobs.leaseUntil, now)),
        ));
        const due = await tx.select().from(schema.deliveryJobs).where(and(
          isNull(schema.deliveryJobs.completedAt), isNull(schema.deliveryJobs.failedAt),
          lt(schema.deliveryJobs.attempts, 5),
          lte(schema.deliveryJobs.nextAttemptAt, now),
          or(isNull(schema.deliveryJobs.leaseUntil), lte(schema.deliveryJobs.leaseUntil, now)),
        )).orderBy(schema.deliveryJobs.nextAttemptAt).limit(Math.max(1, Math.min(2, limit))).for('update', { skipLocked: true });
        const claimed: DeliveryJob[] = [];
        for (const job of due) {
          const [updated] = await tx.update(schema.deliveryJobs).set({
            leaseUntil: new Date(now.getTime() + 5 * 60_000), leaseToken: randomUUID(), attempts: job.attempts + 1,
          }).where(eq(schema.deliveryJobs.id, job.id)).returning();
          // The row is locked by this transaction, so the update always returns it; guard for the type system.
          if (updated) claimed.push(updated);
        }
        return claimed;
      });
    },
    async finishJob(job: DeliveryJob, succeeded: boolean, now = new Date()) {
      if (!job.leaseToken) throw new Error('A job lease is required.');
      await database.update(schema.deliveryJobs).set({
        leaseUntil: null, leaseToken: null,
        completedAt: succeeded ? now : null,
        failedAt: !succeeded && job.attempts >= 5 ? now : null,
        nextAttemptAt: new Date(now.getTime() + Math.min(60, 2 ** job.attempts) * 60_000),
      }).where(and(eq(schema.deliveryJobs.id, job.id), eq(schema.deliveryJobs.leaseToken, job.leaseToken)));
    },
    async addUpload(key: string, registrationId: string, size: number) {
      await database.insert(schema.uploads).values({ key, registrationId, size });
    },
    async findUpload(key: string, registrationId: string) {
      return (await database.select().from(schema.uploads).where(and(eq(schema.uploads.key, key), eq(schema.uploads.registrationId, registrationId))).limit(1))[0];
    },
    async completeUpload(key: string, registrationId: string) {
      await database.update(schema.uploads).set({ completedAt: new Date() }).where(and(eq(schema.uploads.key, key), eq(schema.uploads.registrationId, registrationId)));
    },
  };
}
export type RegistrationStore = ReturnType<typeof createStore>;
