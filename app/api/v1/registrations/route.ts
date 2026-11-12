import { siteConfig } from '../../../../lib/site-config';
import { idempotencySchema, registrationSchema } from '../../../../lib/registration/contract';
import { createRegistrationService } from '../../../../lib/registration/service';
import { enforceOrigin, errorResponse, HttpError, json, parseBody } from '../../../../lib/server/http';
import { clientBucket, limiter } from '../../../../lib/server/rate-limit';
import { registrationRuntime } from '../../../../lib/server/runtime';
import { turnstileVerifier } from '../../../../lib/server/providers/turnstile';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const { config, store } = registrationRuntime();
    enforceOrigin(request, config.NEXT_PUBLIC_SITE_URL);
    limiter.check(`register:${clientBucket(request)}`);
    const key = idempotencySchema.safeParse(request.headers.get('idempotency-key'));
    if (!key.success) throw new HttpError(400, 'invalid_request', 'A valid request reference is required.');
    const input = await parseBody(request, registrationSchema);
    const event = siteConfig.events.find(event => event.id === input.eventId);
    if (!event) throw new HttpError(422, 'invalid_request', 'Choose a published event.', { eventId: 'This event is not available.' });
    const register = createRegistrationService(store, turnstileVerifier(config.TURNSTILE_SECRET_KEY, config.NEXT_PUBLIC_SITE_URL), config.REGISTRATION_TOKEN_SECRET);
    const result = await register(input, key.data, event.optionalPdf);
    return json({ data: result.data }, result.created ? 201 : 200);
  } catch (error) { return errorResponse(error); }
}
