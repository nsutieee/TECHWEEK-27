import { createStore } from '../../../../lib/registration/store';
import { processDeliveries } from '../../../../lib/registration/delivery';
import { secretMatches, hash } from '../../../../lib/registration/service';
import { getDatabase } from '../../../../lib/db/client';
import { readServiceConfig } from '../../../../lib/server/config';
import { errorResponse, HttpError, json } from '../../../../lib/server/http';
import { sendConfirmation } from '../../../../lib/server/providers/brevo';
import { syncRegistration } from '../../../../lib/server/providers/sheets';
import { siteConfig } from '../../../../lib/site-config';

export const runtime = 'nodejs';
export const maxDuration = 90;
export async function POST(request: Request) {
  try {
    const config = readServiceConfig();
    const token = request.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!config || !token || !secretMatches(token, hash(config.CRON_SECRET))) throw new HttpError(401, 'unauthorized', 'Authentication is required.');
    const eventName = (eventId: string) => siteConfig.events.find(event => event.id === eventId)?.name ?? 'your TechWeek event';
    const result = await processDeliveries(createStore(getDatabase()), {
      email: record => sendConfirmation(record, eventName(record.eventId), { key: config.BREVO_API_KEY, sender: config.BREVO_SENDER_EMAIL }),
      sheets: record => syncRegistration(record, eventName(record.eventId), { email: config.GOOGLE_SERVICE_ACCOUNT_EMAIL, privateKey: config.GOOGLE_PRIVATE_KEY, sheetId: config.GOOGLE_SHEET_ID, tab: config.GOOGLE_SHEET_TAB }),
    });
    return json({ data: result });
  } catch (error) { return errorResponse(error); }
}
