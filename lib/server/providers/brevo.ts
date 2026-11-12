import 'server-only';
import type { RegistrationRecord } from '../../db/schema';

export async function sendConfirmation(record: RegistrationRecord, eventName: string, config: { key: string; sender: string }, fetcher: typeof fetch = fetch) {
  const response = await fetcher('https://api.brevo.com/v3/smtp/email', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'api-key': config.key },
    signal: AbortSignal.timeout(12_000),
    body: JSON.stringify({
      sender: { name: 'TechWeek · IEEE NSUT', email: config.sender },
      to: [{ email: record.email, name: record.name }],
      subject: 'Your TechWeek registration reference',
      textContent: `Hello ${record.name},\n\nYour registration for ${eventName} has been recorded.\nReference: ${record.id}\n\nKeep this reference. Follow the event's published rules for eligibility and entry. This message does not confirm any payment, accommodation or HackNSUT crew entry.\n\nTechWeek · IEEE NSUT`,
      headers: { idempotencyKey: `techweek-${record.id}` },
    }),
  });
  if (!response.ok) throw new Error('Email delivery failed.');
}
