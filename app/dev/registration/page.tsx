import { notFound } from 'next/navigation';
import RegistrationForm from '../../../components/RegistrationForm';

export default function RegistrationFixture() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <main className="registration-page section-wrap"><a className="inline-link" href="/">Back to TechWeek</a><h1>Registration fixture</h1><p>Development-only fictional event. Simulated verification is never accepted by the production CAPTCHA provider. No registration is open on this preview; browser tests intercept submissions.</p><div className="registration-body"><RegistrationForm siteKey="" fixture events={[{ id: 'fixture-event', name: 'Fixture event', rules: 'Synthetic workshop for testing the form only. No real event, eligibility or ticket is represented.', optionalPdf: false }]} /></div></main>;
}
