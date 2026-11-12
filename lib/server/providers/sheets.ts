import 'server-only';
import { GoogleAuth } from 'google-auth-library';
import type { RegistrationRecord } from '../../db/schema';
import { withDeadline } from '../deadline';

export const googleAuthClientOptions = { transporterOptions: { timeout: 8000, retry: false } };

export function sheetUpdate(record: RegistrationRecord, eventName: string, sheetId: string, tab: string) {
  // Rows are reserved by the database sequence; retries overwrite instead of append.
  const range = `'${tab.replaceAll("'", "''")}'!A${record.sheetRow}:H${record.sheetRow}`;
  return {
    url: `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}?valueInputOption=RAW`,
    body: { range, majorDimension: 'ROWS', values: [[record.id, record.createdAt.toISOString(), eventName, record.eventId, record.name, record.email, record.institution, record.consentVersion]] },
  };
}
export async function syncRegistration(record: RegistrationRecord, eventName: string, config: { email: string; privateKey: string; sheetId: string; tab: string }) {
  const auth = new GoogleAuth({
    clientOptions: googleAuthClientOptions,
    credentials: { client_email: config.email, private_key: config.privateKey.replaceAll('\\n', '\n') },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const token = await withDeadline((async () => {
    const client = await auth.getClient();
    return client.getAccessToken();
  })(), 8000);
  if (!token.token) throw new Error('Sheets authentication failed.');
  const update = sheetUpdate(record, eventName, config.sheetId, config.tab);
  const response = await fetch(update.url, { method: 'PUT', headers: { Authorization: `Bearer ${token.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(update.body), signal: AbortSignal.timeout(12_000) });
  if (!response.ok) throw new Error('Sheets delivery failed.');
}
