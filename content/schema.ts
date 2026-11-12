import { z } from 'zod';
import { DAY_IDS } from './days';

/**
 * Runtime validation of the content model (docs/ARCHITECTURE.md §7). Exercised by tests/unit/content.test.ts.
 * It enforces the approved decisions mechanically: HackNSUT never enters the internal catalog (D1) and an event
 * cannot take online registration unless its fee is confirmed free (D8).
 */
const source = z.string().trim().min(1);
const fact = <T extends z.ZodType>(value: T) => z.discriminatedUnion('status', [
  z.object({ status: z.literal('confirmed'), value, source }).strict(),
  z.object({ status: z.literal('pending') }).strict(),
]);

const isoDate = z.iso.date();
const isoDateTimeWithOffset = z.iso.datetime({ offset: true });
const httpsUrl = z.url().refine(value => {
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password;
}, 'Use a public https URL without credentials.');
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/);
const dayId = z.enum(DAY_IDS);

export const daySchema = z.object({
  id: dayId,
  index: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  planetName: z.string().trim().min(1),
  intent: z.string().trim().min(1).max(120),
  date: fact(isoDate),
}).strict();

export const daysSchema = z.array(daySchema).length(DAY_IDS.length).superRefine((list, context) => {
  list.forEach((day, position) => {
    if (day.id !== DAY_IDS[position] || day.index !== position + 1) {
      context.addIssue({ code: 'custom', message: `Day ${position + 1} must be ${DAY_IDS[position]}.`, path: [position] });
    }
  });
});

const eventFee = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('free') }).strict(),
  z.object({ kind: z.literal('paid'), amountInr: z.number().int().positive() }).strict(),
]);

const question = z.object({
  key: z.string().regex(/^[a-z][a-z0-9_]{0,39}$/),
  label: z.string().trim().min(1).max(120),
  required: z.boolean(),
  maxLength: z.number().int().min(1).max(2000),
}).strict();

const upload = z.discriminatedUnion('accepted', [
  z.object({ accepted: z.literal(false) }).strict(),
  z.object({ accepted: z.literal(true), required: z.boolean(), maxBytes: z.number().int().min(1).max(5 * 1024 * 1024) }).strict(),
]);

const individualPolicy = z.object({
  mode: z.literal('individual'),
  opensAt: isoDateTimeWithOffset,
  closesAt: isoDateTimeWithOffset,
  capacity: fact(z.number().int().positive()),
  rulesVersion: z.string().trim().min(1).max(40),
  rules: z.string().trim().min(1),
  questions: z.array(question),
  upload,
}).strict().superRefine((policy, context) => {
  if (Date.parse(policy.opensAt) >= Date.parse(policy.closesAt)) {
    context.addIssue({ code: 'custom', message: 'Registration must open before it closes.', path: ['closesAt'] });
  }
  const keys = policy.questions.map(item => item.key);
  if (new Set(keys).size !== keys.length) context.addIssue({ code: 'custom', message: 'Question keys must be unique.', path: ['questions'] });
});

const registrationPolicy = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('pending') }).strict(),
  z.object({ mode: z.literal('none') }).strict(),
  z.object({ mode: z.literal('external'), url: fact(httpsUrl) }).strict(),
  individualPolicy,
]);

export const eventSchema = z.object({
  slug,
  dayId,
  title: z.string().trim().min(1).max(120),
  summary: fact(z.string().trim().min(1)),
  startsAt: fact(isoDateTimeWithOffset),
  endsAt: fact(isoDateTimeWithOffset),
  venue: fact(z.string().trim().min(1)),
  fee: fact(eventFee),
  registration: registrationPolicy,
}).strict().superRefine((event, context) => {
  if (event.slug === 'hacknsut') {
    context.addIssue({ code: 'custom', message: 'HackNSUT registers on its own website (D1); it is not a catalog event.', path: ['slug'] });
  }
  if (event.registration.mode === 'individual' && !(event.fee.status === 'confirmed' && event.fee.value.kind === 'free')) {
    context.addIssue({ code: 'custom', message: 'Online registration needs a fee confirmed as free; paid events need an approved payments phase (D8).', path: ['fee'] });
  }
});

export const eventsSchema = z.array(eventSchema).superRefine((list, context) => {
  const slugs = list.map(event => event.slug);
  if (new Set(slugs).size !== slugs.length) context.addIssue({ code: 'custom', message: 'Event slugs must be unique.' });
});

export const hacknsutSchema = z.object({
  name: z.literal('HackNSUT'),
  subtitle: z.literal('Mission Control'),
  durationHours: fact(z.literal(24)),
  registrationUrl: fact(httpsUrl),
  startsAt: fact(isoDateTimeWithOffset),
  dayId: fact(dayId),
  teamSize: fact(z.string().trim().min(1)),
  eligibility: fact(z.string().trim().min(1)),
}).strict();

export const festivalSchema = z.object({
  name: z.string().trim().min(1),
  tagline: z.literal('BEYOND THE KNOWN.'),
  organiser: fact(z.string().trim().min(1)),
  year: fact(z.literal(2027)),
  venue: fact(z.string().trim().min(1)),
  privacyContact: fact(z.email()),
  retentionStatement: fact(z.string().trim().min(1)),
  activation: z.object({ registrationRequested: z.boolean(), policiesReviewed: z.boolean() }).strict(),
}).strict();
