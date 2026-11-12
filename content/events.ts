import type { DayId } from './days';
import type { Fact } from './facts';

/** D8: fees are unknown until confirmed. No payment gateway exists, so only a confirmed free fee can open online registration. */
export type EventFee = { readonly kind: 'free' } | { readonly kind: 'paid'; readonly amountInr: number };

export interface EventQuestion {
  readonly key: string;
  readonly label: string;
  readonly required: boolean;
  readonly maxLength: number;
}

export type UploadPolicy =
  | { readonly accepted: false }
  | { readonly accepted: true; readonly required: boolean; readonly maxBytes: number };

export interface RegistrationWindow {
  /** ISO date-time with an explicit offset. */
  readonly opensAt: string;
  readonly closesAt: string;
  /** Pending means no limit is enforced or shown. */
  readonly capacity: Fact<number>;
  /** Stored with each registration as proof of the accepted rules. */
  readonly rulesVersion: string;
  readonly rules: string;
  readonly questions: readonly EventQuestion[];
  readonly upload: UploadPolicy;
}

/**
 * How an event takes registrations. v1 supports `individual` only on this platform.
 * HackNSUT is not in this catalog: it registers on its own website (D1, content/hacknsut.ts).
 */
export type RegistrationPolicy =
  | { readonly mode: 'pending' }
  | { readonly mode: 'none' }
  | { readonly mode: 'external'; readonly url: Fact<string> }
  | ({ readonly mode: 'individual' } & RegistrationWindow);

export interface FestivalEvent {
  /** URL slug and registration event id: /^[a-z0-9][a-z0-9-]{0,79}$/. */
  readonly slug: string;
  readonly dayId: DayId;
  readonly title: string;
  readonly summary: Fact<string>;
  readonly startsAt: Fact<string>;
  readonly endsAt: Fact<string>;
  readonly venue: Fact<string>;
  readonly fee: Fact<EventFee>;
  readonly registration: RegistrationPolicy;
}

/**
 * The confirmed TechWeek '27 event catalog. Empty until organisers confirm events.
 * Add an event only with confirmed details; everything unknown stays PENDING.
 */
export const events: readonly FestivalEvent[] = [];

export function findEvent(slug: string): FestivalEvent | undefined {
  return events.find(event => event.slug === slug);
}

export function eventsForDay(dayId: DayId): readonly FestivalEvent[] {
  return events.filter(event => event.dayId === dayId);
}

/** True only when the event's own content allows online registration on this platform (server activation gates still apply). */
export function acceptsInternalRegistration(event: FestivalEvent): event is FestivalEvent & { readonly registration: { readonly mode: 'individual' } & RegistrationWindow } {
  return event.registration.mode === 'individual' && event.fee.status === 'confirmed' && event.fee.value.kind === 'free';
}
