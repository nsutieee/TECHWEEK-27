import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { connection } from 'next/server';
import RegistrationForm from '../../../components/RegistrationForm';
import { PageFrame } from '../../../components/layout/PageFrame';
import { acceptsInternalRegistration, events, findEvent } from '../../../content/events';
import { registrationIsOpen } from '../../../lib/server/config';
import { siteConfig } from '../../../lib/site-config';

export function generateStaticParams() {
  return events.filter(acceptsInternalRegistration).map(event => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: PageProps<'/register/[slug]'>): Promise<Metadata> {
  const event = findEvent((await params).slug);
  return event === undefined ? {} : { title: `Register for ${event.title} | TechWeek ’27`, robots: { index: false } };
}

/** Event-first registration for one TechWeek event (individual policy only). */
export default async function RegisterForEventPage({ params }: PageProps<'/register/[slug]'>) {
  const { slug } = await params;
  // D1: HackNSUT registers on its own website and never enters this form. next.config.ts also redirects this path.
  if (slug === 'hacknsut') redirect('/hacknsut');
  const event = findEvent(slug);
  if (event === undefined || !acceptsInternalRegistration(event)) notFound();

  // Activation depends on runtime server configuration, so it is read per request.
  await connection();
  const registrationEvent = siteConfig.events.find(candidate => candidate.id === event.slug);
  const open = registrationEvent !== undefined && registrationIsOpen();

  return <PageFrame current="register">
    <div className="page-intro">
      <h1>Register for {event.title}</h1>
      <p>Read the event page for its rules before registering.</p>
      <p><a href={`/events/${event.slug}`}>About {event.title}</a></p>
    </div>
    {open
      ? <div className="registration-body"><RegistrationForm events={[registrationEvent]} siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ''} /></div>
      : <p className="pending-fact">Registration for this event is not open.</p>}
  </PageFrame>;
}
