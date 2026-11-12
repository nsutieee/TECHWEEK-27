import type { DayId } from './days';

/**
 * Visual identity of each world (docs/CREATIVE_DIRECTION.md §6). Creative direction only: it never
 * describes the programme. Scene parameters (materials, cameras) are added in Phase 3.
 */
export interface PlanetDefinition {
  readonly dayId: DayId;
  readonly world: string;
  readonly signature: string;
  /** CSS custom property holding this planet's UI accent (app/tokens.css). */
  readonly accentToken: `--color-planet-${DayId}`;
}

export const planets: readonly PlanetDefinition[] = [
  { dayId: 'origin', world: 'Massive gas giant', signature: 'Scale: it fills the sky', accentToken: '--color-planet-origin' },
  { dayId: 'nexus', world: 'Ocean world', signature: 'A glowing network of lights on the night side', accentToken: '--color-planet-nexus' },
  { dayId: 'forge', world: 'Volcanic rocky world', signature: 'Molten fissures that breathe slowly', accentToken: '--color-planet-forge' },
  { dayId: 'aurora', world: 'Ice world', signature: 'Polar aurora curtains', accentToken: '--color-planet-aurora' },
  { dayId: 'zenith', world: 'Ringed giant', signature: 'Rings crossing the frame', accentToken: '--color-planet-zenith' },
];

export function findPlanet(dayId: DayId): PlanetDefinition {
  const planet = planets.find(candidate => candidate.dayId === dayId);
  if (planet === undefined) throw new Error(`No planet for day: ${dayId}`);
  return planet;
}
