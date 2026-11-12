import 'server-only';
import { z } from 'zod';
import { siteConfig } from '../site-config';
import type { RegistrationEvent } from '../site-config';
import type { RegistrationStore } from '../registration/store';
import { secretMatches } from '../registration/service';
import { serviceRuntime } from './runtime';
import { clientBucket, limiter } from './rate-limit';
import { enforceOrigin, HttpError } from './http';

export function createUploadAccess(getRuntime: () => { config: { NEXT_PUBLIC_SITE_URL: string }; store: RegistrationStore }, events: readonly RegistrationEvent[], rate = limiter) {
  return async (request: Request, id: string) => {
  const { config, store } = getRuntime();
  enforceOrigin(request, config.NEXT_PUBLIC_SITE_URL);
  if (!z.uuid().safeParse(id).success) throw new HttpError(401, 'unauthorized', 'The upload session is not valid.');
  rate.check(`upload:${clientBucket(request)}`, 12);
  const record = await store.findById(id);
  const token = request.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!record || !token || record.uploadExpiresAt.getTime() < Date.now() || !secretMatches(token, record.uploadTokenHash)) throw new HttpError(401, 'unauthorized', 'The upload session has expired or is not valid.');
  if (!events.find(event => event.id === record.eventId)?.optionalPdf) throw new HttpError(403, 'unauthorized', 'This event does not accept attachments.');
  rate.check(`upload-record:${id}`, 8);
  return { store, record };
  };
}
export const uploadAccess = createUploadAccess(serviceRuntime, siteConfig.events);
