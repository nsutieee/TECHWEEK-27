import type { Metadata } from 'next';
import Brand from '../../components/Brand';
import RegistrationForm from '../../components/RegistrationForm';
import { siteConfig } from '../../lib/site-config';
import { registrationIsOpen } from '../../lib/server/config';

export const metadata: Metadata = { title: 'Registration | TechWeek ’27' };
export const dynamic = 'force-dynamic';
export default function RegisterPage() {
  const open = registrationIsOpen();
  return <main className="registration-page section-wrap"><Brand href="/" preload /><div className="registration-layout"><div className="registration-intro"><h1>Your next mission starts here.</h1><p>Join the TechWeek expedition. Bring your curiosity; find the people who share it.</p><a className="inline-link" href="/#missions">Explore the expedition</a></div><div className="registration-body">{open ? <><h2>Reserve your place.</h2><p>Choose a published event and read its participation rules. HackNSUT crew registration is handled on its separate site.</p><RegistrationForm events={siteConfig.events} siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!} /></> : <><h2>Boarding opens soon.</h2><p>Registration is not open yet.</p><p>Confirmed dates, eligibility and event rules will be published before we open. You can still explore the preview and save a personal flight plan.</p><a className="button button-gold" href="/#missions">Discover the missions</a></>}</div></div><a className="inline-link" href="/privacy">Privacy and your details</a></main>;
}
