import { type Fact, PENDING } from './facts';

/** The five festival days, in order (approved: five days, five planets). */
export const DAY_IDS = ['origin', 'nexus', 'forge', 'aurora', 'zenith'] as const;
export type DayId = (typeof DAY_IDS)[number];
export type DayIndex = 1 | 2 | 3 | 4 | 5;

export interface DayDefinition {
  readonly id: DayId;
  readonly index: DayIndex;
  /** Approved working planet name. */
  readonly planetName: string;
  /**
   * Creative one-line intent for the day's world. Draft copy: it describes the planet's character,
   * not the programme, and needs organiser sign-off before launch (ACCEPTANCE_CRITERIA §7).
   */
  readonly intent: string;
  /** ISO date (YYYY-MM-DD) once confirmed. */
  readonly date: Fact<string>;
}

export const days: readonly DayDefinition[] = [
  { id: 'origin', index: 1, planetName: 'Origin', intent: 'Where the expedition begins.', date: PENDING },
  { id: 'nexus', index: 2, planetName: 'Nexus', intent: 'Where minds connect.', date: PENDING },
  { id: 'forge', index: 3, planetName: 'Forge', intent: 'Where ideas take shape.', date: PENDING },
  { id: 'aurora', index: 4, planetName: 'Aurora', intent: 'Where the sky lights up.', date: PENDING },
  { id: 'zenith', index: 5, planetName: 'Zenith', intent: 'The highest point of the journey.', date: PENDING },
];

export function isDayId(value: string): value is DayId {
  return (DAY_IDS as readonly string[]).includes(value);
}

export function findDay(id: DayId): DayDefinition {
  const day = days.find(candidate => candidate.id === id);
  if (day === undefined) throw new Error(`Unknown day: ${id}`);
  return day;
}

/** Previous and next days for direct day-to-day navigation. */
export function dayNeighbours(id: DayId): { readonly previous: DayDefinition | undefined; readonly next: DayDefinition | undefined } {
  const position = days.findIndex(day => day.id === id);
  return { previous: days[position - 1], next: days[position + 1] };
}
