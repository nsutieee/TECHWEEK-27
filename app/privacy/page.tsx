import type { Metadata } from 'next';
import Brand from '../../components/Brand';
import { siteConfig } from '../../lib/site-config';

export const metadata: Metadata = { title: 'Privacy | TechWeek ’27' };
export default function PrivacyPage() {
  return <main className="registration-page section-wrap"><Brand href="/" /><article className="privacy-copy"><h1>Privacy and your details.</h1>
    {!siteConfig.policiesReviewed && <p>The registration privacy notice is being prepared. Registration remains closed until the organiser confirms these details.</p>}
    <h2>Registration</h2><p>When registration opens, the form will ask for your name, email, optional institution and chosen event, with your agreement to the published participation rules. These details support event administration and confirmation messages. A saved flight plan stays on your device and does not register you.</p>
    <h2>Services supporting registration</h2><p>Configured registrations are stored in a private Postgres database. Confirmation messages use Brevo; an organiser spreadsheet uses Google Sheets. Cloudflare Turnstile provides abuse checks. If an event accepts an optional PDF, it uploads directly to a private AWS S3 bucket. These services are used only when their registration features are enabled.</p>
    <h2>Optional analytics</h2><p>If analytics is configured, you can allow or decline it. The configured PostHog integration measures page visits without form-field capture or session recordings. Analytics consent is separate from registration consent.</p>
    <h2>Retention and contact</h2><p>{siteConfig.retentionStatement || 'The organiser will publish the retention period before opening registration.'}</p><p>{siteConfig.privacyContact ? <>For questions or deletion requests, contact <a className="inline-link" href={`mailto:${siteConfig.privacyContact}`}>{siteConfig.privacyContact}</a>.</> : 'The organiser’s privacy contact will be published before opening registration.'}</p>
    <a className="button button-gold" href="/">Back to TechWeek</a></article></main>;
}
