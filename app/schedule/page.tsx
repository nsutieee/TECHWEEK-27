import type { Metadata } from 'next';
import { PageFrame } from '../../components/layout/PageFrame';
import { PendingFact } from '../../components/ui/PendingFact';
import { days } from '../../content/days';
import { eventsForDay } from '../../content/events';
import { formatFestivalDate } from '../../content/facts';

export const metadata: Metadata = {
  title: 'Schedule | TechWeek ’27',
  description: 'All five days of TechWeek ’27. Dates and events are published as they are confirmed.',
};

/** The accessible, no-WebGL path to every day and event (docs/ARCHITECTURE.md §5). */
export default function SchedulePage() {
  return <PageFrame current="schedule">
    <div className="page-intro">
      <h1>Schedule</h1>
      <p>Five days. Five worlds. Dates and events appear here as they are confirmed.</p>
    </div>
    {days.map(day => {
      const dayEvents = eventsForDay(day.id);
      return <section key={day.id} aria-labelledby={`schedule-${day.id}`} className="schedule-day">
        <h2 id={`schedule-${day.id}`}><a href={`/days/${day.id}`}><span className="day-index">Day {day.index}</span> {day.planetName}</a></h2>
        <dl className="fact-list">
          <dt>Date</dt>
          <dd><PendingFact fact={day.date} render={formatFestivalDate} /></dd>
        </dl>
        {dayEvents.length > 0
          ? <ul className="content-list">{dayEvents.map(event => <li key={event.slug}><a href={`/events/${event.slug}`}>{event.title}</a></li>)}</ul>
          : <p className="empty-state">Events for Day {day.index} will be announced.</p>}
      </section>;
    })}
  </PageFrame>;
}
