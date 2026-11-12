import { registrationIsOpen, readServiceConfig } from '../lib/server/config';
import { siteConfig } from '../lib/site-config';

const problems: string[] = [];
if (!siteConfig.registrationRequested) problems.push('New registration admission is disabled (content/festival.ts activation gates).');
if (!siteConfig.policiesReviewed) problems.push('Programme/privacy/consent review has not been confirmed.');
if (!siteConfig.events.length) problems.push('No confirmed registration events are published (content/events.ts; each needs an individual policy and a fee confirmed free).');
if (!siteConfig.privacyContact || !siteConfig.retentionStatement) problems.push('Organiser privacy contact/retention wording is incomplete.');
if (!readServiceConfig()) problems.push('Service environment is incomplete or invalid. Compare .env.example; values are never printed by this check.');
if (!registrationIsOpen() && !problems.length) problems.push('Review event IDs/rules, HTTPS origin and optional upload configuration.');
if (problems.length) {
  console.error('Live registration is not ready:');
  for (const problem of problems) console.error(`- ${problem}`);
  process.exitCode = 1;
} else {
  console.log('Local registration configuration checks passed. Verify migration, permissions, scheduler and an authorised live submission before publication.');
}
