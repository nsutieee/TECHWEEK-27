import type { MetadataRoute } from 'next';
import { siteOrigin } from '../lib/site-url';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/dev/'] },
    sitemap: `${siteOrigin()}/sitemap.xml`,
  };
}
