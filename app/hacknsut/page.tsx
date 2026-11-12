import type { Metadata } from 'next';
import { PageFrame } from '../../components/layout/PageFrame';
import { PendingFact } from '../../components/ui/PendingFact';
import { findDay } from '../../content/days';
import { formatFestivalDateTime } from '../../content/facts';
import { hacknsut } from '../../content/hacknsut';
import { approvedHacknsutUrl } from '../../lib/public-config';
import { siteConfig } from '../../lib/site-config';

export const metadata: Metadata = {
  title: 'HackNSUT: Mission Control | TechWeek ’27',
  description: 'HackNSUT: Mission Control, the 24-hour hackathon of TechWeek ’27. Registration happens on the HackNSUT website.',
};

/**
 * Informational Mission Control page (D1). HackNSUT registers on its own website; this page links there only once
 * the real URL is confirmed in content/hacknsut.ts. Until then it shows a non-clickable pending state.
 */
export default function HackNsutPage() {
  const registrationUrl = approvedHacknsutUrl(siteConfig.hacknsutUrl);

  return <PageFrame current="hacknsut">
    <div className="page-intro">
      <h1>{hacknsut.name} <span className="title-subline">{hacknsut.subtitle}</span></h1>
      <PendingFact fact={hacknsut.durationHours} render={hours => <p>A {hours}-hour hackathon, part of TechWeek ’27.</p>} />
    </div>
    <dl className="fact-list">
      <dt>Starts</dt>
      <dd><PendingFact fact={hacknsut.startsAt} render={formatFestivalDateTime} /></dd>
      <dt>Day</dt>
      <dd><PendingFact fact={hacknsut.dayId} render={dayId => { const day = findDay(dayId); return <a href={`/days/${day.id}`}>Day {day.index}, {day.planetName}</a>; }} /></dd>
      <dt>Team size</dt>
      <dd><PendingFact fact={hacknsut.teamSize} render={size => size} /></dd>
      <dt>Eligibility</dt>
      <dd><PendingFact fact={hacknsut.eligibility} render={rule => rule} /></dd>
    </dl>
    <section aria-labelledby="hacknsut-registration-heading">
      <h2 id="hacknsut-registration-heading">Registration</h2>
      <p>HackNSUT registration happens on the HackNSUT website, not on this site.</p>
      {registrationUrl === null
        ? <p className="pending-fact" data-testid="hacknsut-registration-pending">The registration link will be published here once it is confirmed.</p>
        : <a className="button button-gold" href={registrationUrl} rel="noopener noreferrer">Register on the HackNSUT website</a>}
    </section>
  </PageFrame>;
}
