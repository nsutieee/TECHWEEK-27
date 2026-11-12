import { boolean, index, integer, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

export const registrations = pgTable('registrations', {
  id: uuid('id').primaryKey(),
  idempotencyKey: uuid('idempotency_key').notNull(),
  requestHash: text('request_hash').notNull(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  institution: text('institution').notNull(),
  eventId: text('event_id').notNull(),
  consent: boolean('consent').notNull(),
  consentVersion: text('consent_version').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  sheetRow: integer('sheet_row').generatedAlwaysAsIdentity({ startWith: 2 }).notNull(),
  uploadTokenHash: text('upload_token_hash').notNull(),
  uploadExpiresAt: timestamp('upload_expires_at', { withTimezone: true }).notNull(),
}, table => [uniqueIndex('registrations_idempotency_unique').on(table.idempotencyKey), uniqueIndex('registrations_email_event_unique').on(table.email, table.eventId)]);

export const deliveryJobs = pgTable('delivery_jobs', {
  id: uuid('id').primaryKey(),
  registrationId: uuid('registration_id').notNull().references(() => registrations.id),
  kind: text('kind', { enum: ['email', 'sheets'] }).notNull(),
  attempts: integer('attempts').notNull().default(0),
  nextAttemptAt: timestamp('next_attempt_at', { withTimezone: true }).notNull().defaultNow(),
  leaseUntil: timestamp('lease_until', { withTimezone: true }),
  leaseToken: uuid('lease_token'),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  failedAt: timestamp('failed_at', { withTimezone: true }),
}, table => [uniqueIndex('delivery_registration_kind_unique').on(table.registrationId, table.kind), index('delivery_due_index').on(table.nextAttemptAt)]);

export const uploads = pgTable('registration_uploads', {
  key: text('key').primaryKey(),
  registrationId: uuid('registration_id').notNull().references(() => registrations.id),
  size: integer('size').notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
});
export type RegistrationRecord = typeof registrations.$inferSelect;
export type DeliveryJob = typeof deliveryJobs.$inferSelect;
