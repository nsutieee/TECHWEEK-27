import 'server-only';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { RegistrationInput, RegistrationReceipt } from './contract';
import type { RegistrationStore } from './store';
import { RegistrationConflict } from './store';
import { HttpError } from '../server/http';

export const hash = (value: string) => createHash('sha256').update(value).digest('hex');
export function secretMatches(candidate: string, expectedHash: string) {
  const received = Buffer.from(hash(candidate));
  const expected = Buffer.from(expectedHash);
  return received.length === expected.length && timingSafeEqual(received, expected);
}
export function createRegistrationService(store: RegistrationStore, verify: (token: string) => Promise<boolean>, secret: string) {
  function receipt(record: Awaited<ReturnType<RegistrationStore['create']>>['record'], optionalPdf: boolean): RegistrationReceipt {
    return { id: record.id, ...(optionalPdf && record.uploadExpiresAt.getTime() > Date.now() && {
      uploadToken: createHmac('sha256', secret).update(`${record.id}:${record.idempotencyKey}`).digest('hex'),
      uploadExpiresAt: record.uploadExpiresAt.toISOString(),
    }) };
  }
  return async (input: RegistrationInput, idempotencyKey: string, optionalPdf = false) => {
    const { turnstileToken, ...data } = input;
    const requestHash = hash(JSON.stringify(data));
    const existing = await store.findByKey(idempotencyKey);
    if (existing) {
      if (existing.requestHash !== requestHash) throw new HttpError(409, 'conflict', 'This request has changed. Start a new registration.');
      return { data: receipt(existing, optionalPdf), created: false };
    }
    if (!await verify(turnstileToken)) throw new HttpError(422, 'captcha_failed', 'Verification expired or failed. Please verify again.');
    const id = randomUUID();
    const uploadToken = createHmac('sha256', secret).update(`${id}:${idempotencyKey}`).digest('hex');
    try {
      const result = await store.create({ ...data, id, idempotencyKey, requestHash, consentVersion: '2027-01', uploadTokenHash: hash(uploadToken), uploadExpiresAt: new Date(Date.now() + 20 * 60_000) });
      return { data: receipt(result.record, optionalPdf), created: result.created };
    } catch (error) {
      if (error instanceof RegistrationConflict) throw new HttpError(409, 'conflict', 'This registration could not be created. If you already submitted, keep your original reference.');
      throw error;
    }
  };
}
