import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageFrame } from '../../../components/layout/PageFrame';
import { PendingFact } from '../../../components/ui/PendingFact';
import { DAY_IDS, dayNeighbours, findDay, isDayId } from '../../../content/days';
import { eventsForDay } from '../../../content/events';
import { formatFestivalDate } from '../../../content/facts';

export function generateStaticParams() {
  return DAY_IDS.map(day => ({ day }));
}

export async function generateMetadata({ params }: PageProps<'/days/[day]'>): Promise<Metadata> {
  const { day } = await params;
  if (!isDayId(day)) return {};
  const definition = findDay(day);
  return {
    title: `${definition.planetName}, Day ${definition.index} | TechWeek ’27`,
    description: `Day ${definition.index} of TechWeek ’27: ${definition.planetName}. ${definition.intent}`,
  };
}

export default async function DayPage({ params }: PageProps<'/days/[day]'>) {
  const { day } = await params;
  if (!isDayId(day)) notFound();
  const definition = findDay(day);
  const dayEvents = eventsForDay(day);
  const { previous, next } = dayNeighbours(day);

  return <PageFrame current="days">
    <div className="page-intro">
      <h1>{definition.planetName}</h1>
      <p><span className="day-index">Day {definition.index}</span> of TechWeek ’27. {definition.intent}</p>
    </div>
    <dl className="fact-list">
      <dt>Date</dt>
      <dd><PendingFact fact={definition.date} render={formatFestivalDate} /></dd>
    </dl>
    <section aria-labelledby="day-events-heading">
      <h2 id="day-events-heading">Events</h2>
      {dayEvents.length > 0
        ? <ul className="content-list">{dayEvents.map(event => <li key={event.slug}><a href={`/events/${event.slug}`}>{event.title}</a></li>)}</ul>
        : <p className="empty-state">Events for Day {definition.index} will be announced.</p>}
    </section>
    <nav aria-label="Other days">
      <ul className="day-pager">
        {previous !== undefined && <li><a href={`/days/${previous.id}`}>Previous: Day {previous.index}, {previous.planetName}</a></li>}
        {next !== undefined && <li><a href={`/days/${next.id}`}>Next: Day {next.index}, {next.planetName}</a></li>}
        <li><a href="/schedule">All five days</a></li>
      </ul>
    </nav>
  </PageFrame>;
}
