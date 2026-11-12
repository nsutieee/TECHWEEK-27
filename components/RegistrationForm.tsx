'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { z } from 'zod';
import type { RegistrationEvent } from '../lib/site-config';
import { receiptSchema, registrationSchema } from '../lib/registration/contract';
import type { RegistrationReceipt } from '../lib/registration/contract';
import Turnstile from './Turnstile';
import RegistrationUpload from './RegistrationUpload';

const failureSchema = z.object({ error: z.object({ message: z.string().max(500), fields: z.record(z.string(), z.string()).optional() }) });
export default function RegistrationForm({ events, siteKey, fixture = false }: { events: readonly RegistrationEvent[]; siteKey: string; fixture?: boolean }) {
  const [token, setToken] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<RegistrationReceipt | null>(null);
  const [eventId, setEventId] = useState(events[0]?.id ?? '');
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const requestKey = useRef('');
  const previousData = useRef('');
  const inFlight = useRef(false);
  useEffect(() => { if (receipt) heading.current?.focus(); }, [receipt]);
  useEffect(() => {
    const first = Object.keys(fields)[0];
    if (first && ['name', 'email', 'institution', 'eventId', 'consent'].includes(first)) (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
  }, [fields]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const data = new FormData(event.currentTarget);
    const input = { name: data.get('name'), email: data.get('email'), institution: data.get('institution'), eventId, consent: data.get('consent') === 'on', turnstileToken: token };
    const parsed = registrationSchema.safeParse(input);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.path[0] === 'turnstileToken' ? 'Complete the verification before registering.' : issue.message;
      setFields(errors); setError('Please check the form and try again.'); return;
    }
    const { name, email, institution, eventId: chosenEvent, consent } = parsed.data;
    const personalData = { name, email, institution, eventId: chosenEvent, consent };
    const signature = JSON.stringify(personalData);
    if (!requestKey.current || previousData.current !== signature) requestKey.current = crypto.randomUUID();
    previousData.current = signature;
    inFlight.current = true; setPending(true); setError(''); setFields({});
    try {
      const response = await fetch('/api/v1/registrations', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestKey.current }, body: JSON.stringify(parsed.data), signal: AbortSignal.timeout(25_000) });
      const body: unknown = await response.json();
      if (!response.ok) {
        const failure = failureSchema.safeParse(body);
        setFields(failure.success ? failure.data.error.fields ?? {} : {});
        throw new Error(failure.success ? failure.data.error.message : 'Registration could not be completed. Please try again.');
      }
      const result = z.object({ data: receiptSchema }).parse(body);
      setReceipt(result.data);
      window.dispatchEvent(new Event('techweek:registered'));
    } catch (failure) {
      setError(failure instanceof Error && failure.name === 'Error' ? failure.message : 'We could not confirm the result. Retry with the same details to check safely.');
      setToken(''); setAttempt(value => value + 1);
    } finally { inFlight.current = false; setPending(false); }
  }

  if (receipt) return <div className="registration-result">
    <h2 ref={heading} tabIndex={-1}>Your registration is recorded.</h2>
    <p>Keep this reference:</p><code className="receipt-reference">{receipt.id}</code>
    <p>Your confirmation email is queued. If delivery is delayed, this reference still identifies your registration.</p>
    {receipt.uploadToken && <RegistrationUpload receipt={receipt} />}
    <a className="button button-gold" href="/">Return to the expedition</a>
  </div>;
  return <form ref={form} className="registration-form" method="post" action="/api/v1/registrations" onSubmit={submit} aria-busy={pending}>
    <noscript><p>This form needs JavaScript for verification. Enable it, then reload this page.</p></noscript>
    {error && <p className="form-error" role="alert">{error}</p>}
    <fieldset disabled={pending}>
      <legend className="sr-only">Participant details</legend>
      {([['name', 'Full name', 'text', 'name', 100], ['email', 'Email address', 'email', 'email', 254], ['institution', 'Institution (optional)', 'text', 'organization', 160]] as const).map(([name, label, type, autoComplete, maxLength]) => <div className="form-field" key={name}>
        <label htmlFor={`registration-${name}`}>{label}</label>
        <input id={`registration-${name}`} name={name} type={type} autoComplete={autoComplete} maxLength={maxLength} required={name !== 'institution'} aria-invalid={Boolean(fields[name])} aria-describedby={fields[name] ? `${name}-error` : undefined} />
        {fields[name] && <p id={`${name}-error`} className="form-error">{fields[name]}</p>}
      </div>)}
      <div className="form-field"><label htmlFor="registration-event">Event</label><select id="registration-event" name="eventId" value={eventId} onChange={event => setEventId(event.target.value)} required aria-invalid={Boolean(fields.eventId)} aria-describedby={fields.eventId ? 'event-rules event-error' : 'event-rules'}>{events.map(event => <option key={event.id} value={event.id}>{event.name}</option>)}</select><p id="event-rules">{events.find(event => event.id === eventId)?.rules}</p>{fields.eventId && <p id="event-error" className="form-error">{fields.eventId}</p>}</div>
      <div className="consent-row"><input id="registration-consent" type="checkbox" name="consent" required aria-invalid={Boolean(fields.consent)} aria-describedby={fields.consent ? 'consent-error' : undefined} /><label htmlFor="registration-consent">I agree to the event rules and the use of my details to process this registration, as described in the <a className="inline-link" href="/privacy" target="_blank" rel="noreferrer">privacy notice (opens in a new tab)</a>.</label></div>
      {fields.consent && <p id="consent-error" className="form-error">{fields.consent}</p>}
      {fixture ? <button className="text-button" type="button" onClick={() => setToken('fixture-verification')}>Simulate verification</button> : <Turnstile key={attempt} siteKey={siteKey} onToken={setToken} />}
      {fields.turnstileToken && <p className="form-error">{fields.turnstileToken}</p>}
      <button className="button button-gold" type="submit" disabled={pending}>{pending ? 'Recording registration…' : 'Register for this event'}</button>
    </fieldset>
  </form>;
}
