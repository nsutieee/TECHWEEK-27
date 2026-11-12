import 'server-only';
import { z } from 'zod';
import { siteConfig } from '../site-config';

const required = z.object({
  DATABASE_URL: z.url().refine(value => ['postgres:', 'postgresql:'].includes(new URL(value).protocol)),
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1),
  TURNSTILE_SECRET_KEY: z.string().min(1),
  REGISTRATION_TOKEN_SECRET: z.string().min(32),
  CRON_SECRET: z.string().min(32),
  BREVO_API_KEY: z.string().min(1),
  BREVO_SENDER_EMAIL: z.email(),
  GOOGLE_SERVICE_ACCOUNT_EMAIL: z.email(),
  GOOGLE_PRIVATE_KEY: z.string().min(1),
  GOOGLE_SHEET_ID: z.string().regex(/^[\w-]+$/),
  GOOGLE_SHEET_TAB: z.string().regex(/^[A-Za-z0-9 _-]{1,80}$/),
});
export type ServiceConfig = z.infer<typeof required>;

export function readServiceConfig(env: NodeJS.ProcessEnv = process.env): ServiceConfig | null {
  const parsed = required.safeParse(env);
  if (!parsed.success) return null;
  const origin = new URL(parsed.data.NEXT_PUBLIC_SITE_URL);
  if (origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password) return null;
  if (origin.protocol !== 'https:' && !(process.env.NODE_ENV !== 'production' && origin.hostname === 'localhost')) return null;
  return parsed.data;
}
export function registrationIsOpen(config = siteConfig): boolean {
  return config.registrationRequested && config.policiesReviewed && config.events.length > 0 &&
    config.events.every(event => event.rules.trim() && event.name.trim() && /^[a-z0-9][a-z0-9-]{0,79}$/.test(event.id)) &&
    new Set(config.events.map(event => event.id)).size === config.events.length &&
    (!config.events.some(event => event.optionalPdf) || Boolean(process.env.AWS_REGION && process.env.S3_UPLOAD_BUCKET)) &&
    Boolean(z.email().safeParse(config.privacyContact).success && config.retentionStatement && readServiceConfig());
}
