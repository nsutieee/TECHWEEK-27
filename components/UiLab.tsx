'use client';

import { useEffect, useState } from 'react';
import FlightPlanList from './FlightPlanList';
import ExpeditionGallery from './ExpeditionGallery';
import { expeditionPhotos } from '../lib/public-assets';
import type { PublicPhoto } from '../lib/public-assets';

const fixtures = {
  demo: ['First Contact', 'The Discovery Lab', 'HackNSUT'],
  worst: [
    'Interplanetary Navigation and Autonomous Spacecraft Engineering',
    'InterstellarCommunicationProtocolDesignChallenge',
    'अंतरिक्ष अन्वेषण और स्वायत्त प्रणालियाँ 🚀',
    '宇宙探査と未来のテクノロジー',
    'مهمة استكشاف الفضاء',
    'AI',
  ],
  empty: [],
  one: ['HackNSUT'],
} satisfies Record<string, readonly string[]>;
type Fixture = keyof typeof fixtures;
const labels: Record<Fixture, string> = { demo: 'Demo data', worst: 'Worst case', empty: 'Empty', one: 'One' };
type Surface = 'flight-plan' | 'gallery';

const worstPhotos: readonly PublicPhoto[] = expeditionPhotos.map((photo, index) => ({
  ...photo,
  caption: [
    'A conversation about interplanetary navigation, autonomous systems, and the ideas a new crew could build together.',
    'InterstellarCommunicationProtocolDesignChallenge',
    'Students learning, sharing discoveries and working through an ambitious technical problem together.',
  ][index] ?? photo.caption,
}));

export default function UiLab() {
  const [fixture, setFixture] = useState<Fixture>('demo');
  const [missions, setMissions] = useState<readonly string[]>(fixtures.demo);
  const [surface, setSurface] = useState<Surface>('flight-plan');
  useEffect(() => {
    const value = new URLSearchParams(location.search).get('data');
    if (new URLSearchParams(location.search).get('surface') === 'gallery') setSurface('gallery');
    if (value && Object.hasOwn(fixtures, value)) {
      const key = value as Fixture;
      setFixture(key);
      setMissions(fixtures[key]);
    }
  }, []);

  function choose(key: Fixture) {
    setFixture(key);
    setMissions(fixtures[key]);
    const url = new URL(location.href);
    url.searchParams.set('data', key);
    url.searchParams.set('surface', surface);
    history.replaceState(null, '', url);
  }

  function chooseSurface(next: Surface) {
    setSurface(next);
    const url = new URL(location.href);
    url.searchParams.set('surface', next);
    url.searchParams.set('data', fixture);
    history.replaceState(null, '', url);
  }

  const galleryPhotos = fixture === 'worst' ? worstPhotos : fixture === 'empty' ? [] : fixture === 'one' ? expeditionPhotos.slice(0, 1) : expeditionPhotos;

  return <main className="ui-lab">
    <a className="inline-link" href="/">← Back to TechWeek</a>
    <h1>Expedition UI lab</h1>
    <p className="supporting-label">Development-only UI stress test</p>
    <p>Live components with long titles, unbroken words, multiple scripts and empty states. Selection persists in the URL. Changes here never alter your saved plan.</p>
    <div className="lab-surface-switch" role="group" aria-label="Component under test">
      <button className="text-button" aria-pressed={surface === 'flight-plan'} onClick={() => chooseSurface('flight-plan')}>Flight plan</button>
      <button className="text-button" aria-pressed={surface === 'gallery'} onClick={() => chooseSurface('gallery')}>Archive gallery</button>
    </div>
    {surface === 'flight-plan' ? <section className="lab-surface" aria-labelledby="lab-heading">
      <h2 id="lab-heading">Your flight plan</h2>
      <p role="status">{missions.length} {missions.length === 1 ? 'mission' : 'missions'} selected</p>
      <FlightPlanList missions={missions} onRemove={name => setMissions(items => items.filter(item => item !== name))} />
    </section> : <ExpeditionGallery photos={galleryPhotos} />}
    <div className="lab-controls" role="group" aria-label="Stress test data">
      {(Object.keys(fixtures) as Fixture[]).map(key => <button key={key} aria-pressed={fixture === key} onClick={() => choose(key)}>{labels[key]}</button>)}
    </div>
  </main>;
}
