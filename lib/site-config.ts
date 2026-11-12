import { acceptsInternalRegistration, events, type FestivalEvent } from '../content/events';
import { festival } from '../content/festival';
import { factValue } from '../content/facts';
import { hacknsut } from '../content/hacknsut';

export type RegistrationEvent = { id: string; name: string; rules: string; optionalPdf: boolean };

/**
 * Compatibility adapter (Phase 1). The facts now live in content/ (docs/ARCHITECTURE.md §7); this module keeps the
 * exact shape the existing registration backend, its tests and check:launch read. Removed in Phase 7.
 * Every default is empty or false: nothing is invented, and all activation gates stay closed (D8).
 */
function toRegistrationEvent(event: FestivalEvent): RegistrationEvent | undefined {
  if (!acceptsInternalRegistration(event)) return undefined;
  const { upload, rules } = event.registration;
  // The v1 backend supports optional PDFs only; an event that requires one waits for Phase 7.
  if (upload.accepted && upload.required) return undefined;
  return { id: event.slug, name: event.title, rules, optionalPdf: upload.accepted };
}

const registrationEvents: readonly RegistrationEvent[] = events
  .map(toRegistrationEvent)
  .filter((event): event is RegistrationEvent => event !== undefined);

export const siteConfig = {
  registrationRequested: festival.activation.registrationRequested,
  policiesReviewed: festival.activation.policiesReviewed,
  privacyContact: factValue(festival.privacyContact) ?? '',
  retentionStatement: factValue(festival.retentionStatement) ?? '',
  events: registrationEvents,
  // D1: the separate HackNSUT website. Empty until the real URL is confirmed in content/hacknsut.ts.
  hacknsutUrl: factValue(hacknsut.registrationUrl) ?? '',
  launchAt: factValue(hacknsut.startsAt) ?? '', // ISO 8601 timestamp with explicit timezone, once confirmed.
};
