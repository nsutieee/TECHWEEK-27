/**
 * A fact about the festival is either confirmed by an organiser (with a recorded source) or pending.
 * Rendering code must handle both, so an unknown date, venue or rule can never be shown as established.
 * See docs/MASTER_PLAN.md §6 (facts register) and docs/ARCHITECTURE.md §7.
 */
export type Fact<T> =
  | { readonly status: 'confirmed'; readonly value: T; readonly source: string }
  | { readonly status: 'pending' };

export const PENDING = { status: 'pending' } as const satisfies Fact<never>;

/** The only wording used for an unconfirmed fact (docs/CREATIVE_DIRECTION.md §4). */
export const PENDING_LABEL = 'To be announced';

export function confirmed<T>(value: T, source: string): Fact<T> {
  return { status: 'confirmed', value, source };
}

export function factValue<T>(fact: Fact<T>): T | undefined {
  return fact.status === 'confirmed' ? fact.value : undefined;
}

const FESTIVAL_TIME_ZONE = 'Asia/Kolkata';

/** Formats a confirmed ISO date (YYYY-MM-DD) for display in the festival's time zone. */
export function formatFestivalDate(isoDate: string): string {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: FESTIVAL_TIME_ZONE }).format(new Date(`${isoDate}T00:00:00+05:30`));
}

/** Formats a confirmed ISO date-time (with an explicit offset) for display in the festival's time zone. */
export function formatFestivalDateTime(isoDateTime: string): string {
  return `${new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeStyle: 'short', timeZone: FESTIVAL_TIME_ZONE }).format(new Date(isoDateTime))} IST`;
}
