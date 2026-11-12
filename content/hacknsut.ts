import type { DayId } from './days';
import { type Fact, confirmed, PENDING } from './facts';

/**
 * HackNSUT: Mission Control. Registration happens on a separate HackNSUT website (D1).
 * This site only informs and, once the real URL is confirmed, links out. Never invent the URL.
 */
export interface HackNsutContent {
  readonly name: 'HackNSUT';
  readonly subtitle: 'Mission Control';
  readonly durationHours: Fact<number>;
  /** Public https URL of the separate HackNSUT website, once supplied by organisers. */
  readonly registrationUrl: Fact<string>;
  /** ISO date-time with an explicit offset for the start of the 24 hours. */
  readonly startsAt: Fact<string>;
  readonly dayId: Fact<DayId>;
  readonly teamSize: Fact<string>;
  readonly eligibility: Fact<string>;
}

export const hacknsut: HackNsutContent = {
  name: 'HackNSUT',
  subtitle: 'Mission Control',
  durationHours: confirmed(24, 'Approved project brief (Phase 0, 2026-11-12)'),
  registrationUrl: PENDING,
  startsAt: PENDING,
  dayId: PENDING,
  teamSize: PENDING,
  eligibility: PENDING,
};
