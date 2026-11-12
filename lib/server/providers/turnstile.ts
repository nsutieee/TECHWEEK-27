import 'server-only';
import { z } from 'zod';

const resultSchema = z.object({ success: z.boolean(), hostname: z.string().optional(), action: z.string().optional() });
export function turnstileVerifier(secret: string, origin: string, fetcher: typeof fetch = fetch) {
  return async (token: string) => {
    const response = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', body: new URLSearchParams({ secret, response: token }), signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error('CAPTCHA provider unavailable.');
    const result = resultSchema.parse(await response.json());
    return result.success && result.hostname === new URL(origin).hostname && result.action === 'registration';
  };
}
