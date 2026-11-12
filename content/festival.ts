import { type Fact, confirmed, PENDING } from './facts';

/** Registration activation gates. These are decisions, not facts, and both stay false until approved (D8). */
export interface ActivationGates {
  /** The organiser has asked for online registration to open. */
  readonly registrationRequested: boolean;
  /** Programme, privacy notice and consent wording have been reviewed. */
  readonly policiesReviewed: boolean;
}

export interface FestivalContent {
  readonly name: string;
  readonly tagline: string;
  readonly organiser: Fact<string>;
  readonly year: Fact<number>;
  readonly venue: Fact<string>;
  /** Email address for privacy questions and deletion requests. */
  readonly privacyContact: Fact<string>;
  readonly retentionStatement: Fact<string>;
  readonly activation: ActivationGates;
}

export const festival: FestivalContent = {
  name: 'TechWeek ’27',
  tagline: 'BEYOND THE KNOWN.',
  organiser: confirmed('IEEE NSUT', 'Existing project brief (PRODUCT.md)'),
  year: confirmed(2027, 'Approved project brief (Phase 0, 2026-11-12)'),
  venue: PENDING,
  privacyContact: PENDING,
  retentionStatement: PENDING,
  activation: { registrationRequested: false, policiesReviewed: false },
};
