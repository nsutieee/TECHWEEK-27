import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageFrame } from '../../../components/layout/PageFrame';
import { PendingFact } from '../../../components/ui/PendingFact';
import { findDay } from '../../../content/days';
import { acceptsInternalRegistration, type EventFee, events, findEvent, type FestivalEvent } from '../../../content/events';
import { formatFestivalDateTime } from '../../../content/facts';
import { approvedHacknsutUrl } from '../../../lib/public-config';

export function generateStaticParams() {
  return events.map(event => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: PageProps<'/events/[slug]'>): Promise<Metadata> {
  const event = findEvent((await params).slug);
  return event === undefined ? {} : { title: `${event.title} | TechWeek ’27` };
}

function formatFee(fee: EventFee): string {
  return fee.kind === 'free' ? 'Free' : `₹${fee.amountInr.toLocaleString('en-IN')}`;
}

function RegistrationStatus({ event }: { readonly event: FestivalEvent }) {
  const policy = event.registration;
  switch (policy.mode) {
    case 'none':
      return <p>No registration is needed for this event.</p>;
    case 'external': {
      // Same https-only, credential-free validation used for the HackNSUT link.
      const url = policy.url.status === 'confirmed' ? approvedHacknsutUrl(policy.url.value) : null;
      return url === null
        ? <p className="pending-fact">The registration link will be published here once it is confirmed.</p>
        : <a className="button button-gold" href={url} rel="noopener noreferrer">Register on the event website</a>;
    }
    case 'individual':
      return acceptsInternalRegistration(event)
        ? <a className="button button-gold" href={`/register/${event.slug}`}>Register for {event.title}</a>
        : <p className="pending-fact">Registration details will be announced.</p>;
    case 'pending':
      return <p className="pending-fact">Registration details will be announced.</p>;
  }
}

export default async function EventPage({ params }: PageProps<'/events/[slug]'>) {
  const event = findEvent((await params).slug);
  if (event === undefined) notFound();
  const day = findDay(event.dayId);

  return <PageFrame current="events">
    <div className="page-intro">
      <h1>{event.title}</h1>
      <p>Part of <a href={`/days/${day.id}`}>Day {day.index}, {day.planetName}</a>.</p>
      <PendingFact fact={event.summary} render={summary => <p>{summary}</p>} />
    </div>
    <dl className="fact-list">
      <dt>Starts</dt>
      <dd><PendingFact fact={event.startsAt} render={formatFestivalDateTime} /></dd>
      <dt>Venue</dt>
      <dd><PendingFact fact={event.venue} render={venue => venue} /></dd>
      <dt>Fee</dt>
      <dd><PendingFact fact={event.fee} render={formatFee} /></dd>
    </dl>
    <section aria-labelledby="event-registration-heading">
      <h2 id="event-registration-heading">Registration</h2>
      <RegistrationStatus event={event} />
    </section>
  </PageFrame>;
}
