import type { MetadataRoute } from 'next';
import { days } from '../content/days';
import { events } from '../content/events';
import { siteOrigin } from '../lib/site-url';

// Public, indexable routes only. Per-event registration forms and dev routes are excluded.
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  const paths = [
    '/',
    '/schedule',
    '/hacknsut',
    '/register',
    '/privacy',
    ...days.map(day => `/days/${day.id}`),
    ...events.map(event => `/events/${event.slug}`),
  ];
  return paths.map(path => ({ url: `${origin}${path}` }));
}
