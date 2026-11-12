import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAY_IDS, dayNeighbours, days, isDayId } from '../../content/days';
import { acceptsInternalRegistration, events, type FestivalEvent } from '../../content/events';
import { confirmed, factValue, formatFestivalDate, PENDING } from '../../content/facts';
import { festival } from '../../content/festival';
import { hacknsut } from '../../content/hacknsut';
import { planets } from '../../content/planets';
import { daysSchema, eventSchema, eventsSchema, festivalSchema, hacknsutSchema } from '../../content/schema';
import { siteConfig } from '../../lib/site-config';

// Test-only fixture. It is never rendered and represents no real event.
const fixtureEvent = {
  slug: 'fixture-workshop',
  dayId: 'forge',
  title: 'Fixture workshop',
  summary: PENDING,
  startsAt: PENDING,
  endsAt: PENDING,
  venue: PENDING,
  fee: PENDING,
  registration: { mode: 'pending' },
} as const satisfies FestivalEvent;

const individualWindow = {
  mode: 'individual',
  opensAt: '2027-01-10T10:00:00+05:30',
  closesAt: '2027-01-20T18:00:00+05:30',
  capacity: PENDING,
  rulesVersion: 'fixture-1',
  rules: 'Fixture rules for schema tests only.',
  questions: [],
  upload: { accepted: false },
} as const;

test('shipped content passes its schemas', () => {
  assert.equal(daysSchema.safeParse(days).success, true);
  assert.equal(eventsSchema.safeParse(events).success, true);
  assert.equal(festivalSchema.safeParse(festival).success, true);
  assert.equal(hacknsutSchema.safeParse(hacknsut).success, true);
});

test('there are exactly five days, in the approved order, each with a planet', () => {
  assert.deepEqual(days.map(day => day.planetName), ['Origin', 'Nexus', 'Forge', 'Aurora', 'Zenith']);
  assert.deepEqual(days.map(day => day.index), [1, 2, 3, 4, 5]);
  assert.deepEqual(planets.map(planet => planet.dayId), [...DAY_IDS]);
  const reordered = [days[1], days[0], ...days.slice(2)];
  assert.equal(daysSchema.safeParse(reordered).success, false);
});

test('no unconfirmed fact is presented as established', () => {
  for (const day of days) assert.equal(day.date.status, 'pending', `${day.id} date`);
  assert.equal(festival.venue.status, 'pending');
  assert.equal(festival.privacyContact.status, 'pending');
  assert.equal(festival.retentionStatement.status, 'pending');
  assert.equal(hacknsut.registrationUrl.status, 'pending');
  assert.equal(hacknsut.startsAt.status, 'pending');
  assert.equal(factValue(hacknsut.durationHours), 24);
  assert.equal(events.length, 0);
});

test('all registration activation gates stay closed and the compatibility adapter invents nothing', () => {
  assert.equal(festival.activation.registrationRequested, false);
  assert.equal(festival.activation.policiesReviewed, false);
  assert.deepEqual(siteConfig, {
    registrationRequested: false,
    policiesReviewed: false,
    privacyContact: '',
    retentionStatement: '',
    events: [],
    hacknsutUrl: '',
    launchAt: '',
  });
});

test('HackNSUT can never enter the internal catalog (D1)', () => {
  const result = eventSchema.safeParse({ ...fixtureEvent, slug: 'hacknsut' });
  assert.equal(result.success, false);
});

test('online registration requires a fee confirmed as free (D8)', () => {
  const pendingFee = { ...fixtureEvent, registration: individualWindow };
  assert.equal(eventSchema.safeParse(pendingFee).success, false, 'pending fee');
  const paidFee = { ...pendingFee, fee: confirmed({ kind: 'paid', amountInr: 100 }, 'fixture') };
  assert.equal(eventSchema.safeParse(paidFee).success, false, 'paid fee');
  const freeFee: FestivalEvent = { ...pendingFee, fee: confirmed({ kind: 'free' }, 'fixture') };
  assert.equal(eventSchema.safeParse(freeFee).success, true, 'free fee');
  assert.equal(acceptsInternalRegistration(freeFee), true);
  assert.equal(acceptsInternalRegistration({ ...fixtureEvent }), false);
});

test('registration windows must open before they close', () => {
  const backwards = { ...fixtureEvent, fee: confirmed({ kind: 'free' }, 'fixture'), registration: { ...individualWindow, opensAt: individualWindow.closesAt } };
  assert.equal(eventSchema.safeParse(backwards).success, false);
});

test('event slugs are unique', () => {
  assert.equal(eventsSchema.safeParse([fixtureEvent, fixtureEvent]).success, false);
});

test('a HackNSUT URL is accepted only as public https without credentials', () => {
  const withUrl = (url: string) => hacknsutSchema.safeParse({ ...hacknsut, registrationUrl: confirmed(url, 'fixture') }).success;
  assert.equal(withUrl('https://hacknsut.example.test/register'), true);
  assert.equal(withUrl('http://hacknsut.example.test'), false);
  assert.equal(withUrl('https://user:pass@hacknsut.example.test'), false);
  assert.equal(withUrl('javascript:alert(1)'), false);
});

test('day helpers support direct day-to-day navigation', () => {
  assert.equal(isDayId('forge'), true);
  assert.equal(isDayId('hacknsut'), false);
  assert.equal(dayNeighbours('origin').previous, undefined);
  assert.equal(dayNeighbours('origin').next?.id, 'nexus');
  assert.equal(dayNeighbours('zenith').next, undefined);
});

test('confirmed dates format in the festival time zone', () => {
  assert.equal(formatFestivalDate('2027-02-01'), '1 February 2027');
});
