const LOCAL_ORIGIN = 'http://localhost:3000';

/**
 * Public origin for absolute URLs (sitemap, robots). NEXT_PUBLIC_SITE_URL is unset until the production domain is
 * chosen (docs/DEPLOYMENT.md); local and preview builds fall back to localhost rather than inventing a domain.
 */
export function siteOrigin(configured: string | undefined = process.env.NEXT_PUBLIC_SITE_URL): string {
  if (configured === undefined || configured === '') return LOCAL_ORIGIN;
  try {
    return new URL(configured).origin;
  } catch {
    return LOCAL_ORIGIN;
  }
}
