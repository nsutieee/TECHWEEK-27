import { z } from 'zod';

const cleanText = (max: number) => z.string().trim().min(1).max(max).refine(value => !/[\u0000-\u001f\u007f]/u.test(value), 'Use a single line of text.');
export const registrationSchema = z.object({
  name: cleanText(100),
  email: z.string().trim().max(254).pipe(z.email()).transform(value => value.toLowerCase()),
  institution: z.union([cleanText(160), z.literal('')]).default(''),
  eventId: z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/),
  consent: z.literal(true, { error: 'Confirm that you agree before registering.' }),
  turnstileToken: z.string().min(1).max(2048),
}).strict();
export type RegistrationInput = z.infer<typeof registrationSchema>;
export type RegistrationData = Omit<RegistrationInput, 'turnstileToken'>;
// Optional fields admit explicit undefined so the type matches what receiptSchema parses (exactOptionalPropertyTypes).
export type RegistrationReceipt = { id: string; uploadToken?: string | undefined; uploadExpiresAt?: string | undefined };
export type ApiErrorCode = 'closed' | 'invalid_request' | 'captcha_failed' | 'rate_limited' | 'conflict' | 'unavailable' | 'unauthorized';
export type ApiFailure = { error: { code: ApiErrorCode; message: string; fields?: Record<string, string> } };
export const receiptSchema = z.object({ id: z.uuid(), uploadToken: z.string().optional(), uploadExpiresAt: z.iso.datetime().optional() });
export const uploadSchema = z.object({ contentType: z.literal('application/pdf'), size: z.number().int().min(1).max(5 * 1024 * 1024) }).strict();
export const idempotencySchema = z.uuid();
