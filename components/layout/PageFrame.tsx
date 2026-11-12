import type { ReactNode } from 'react';
import Brand from '../Brand';
import { days } from '../../content/days';

type Section = 'schedule' | 'hacknsut' | 'register' | 'days' | 'events';

interface PageFrameProps {
  readonly current: Section;
  readonly children: ReactNode;
}

const primaryLinks: ReadonlyArray<{ readonly section: Section; readonly href: string; readonly label: string }> = [
  { section: 'schedule', href: '/schedule', label: 'Schedule' },
  { section: 'hacknsut', href: '/hacknsut', label: 'HackNSUT' },
  { section: 'register', href: '/register', label: 'Register' },
];

/**
 * Phase 1 route skeleton frame: semantic landmarks, skip link and direct links to every day.
 * Visual design arrives with the Phase 2 design system; the home page keeps its own chrome until Phase 4.
 */
export function PageFrame({ current, children }: PageFrameProps) {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="page-frame-header section-wrap">
      <Brand href="/" />
      <nav aria-label="Festival">
        <ul className="page-frame-nav">
          {primaryLinks.map(link => <li key={link.section}><a href={link.href} aria-current={link.section === current ? 'page' : undefined}>{link.label}</a></li>)}
        </ul>
      </nav>
    </header>
    <main id="main" tabIndex={-1} className="page-frame section-wrap">{children}</main>
    <footer className="page-frame-footer section-wrap">
      <nav aria-label="Days">
        <ul className="page-frame-days">
          {days.map(day => <li key={day.id}><a href={`/days/${day.id}`}><span className="day-index">Day {day.index}</span> {day.planetName}</a></li>)}
        </ul>
      </nav>
      <a className="inline-link" href="/privacy">Privacy and your details</a>
    </footer>
  </>;
}
