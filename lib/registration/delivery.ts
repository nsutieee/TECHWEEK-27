import 'server-only';
import type { RegistrationStore } from './store';
import type { RegistrationRecord } from '../db/schema';

export async function processDeliveries(store: RegistrationStore, providers: {
  email: (record: RegistrationRecord) => Promise<void>;
  sheets: (record: RegistrationRecord) => Promise<void>;
}) {
  let claimed = 0, completed = 0, failed = 0;
  for (let index = 0; index < 2; index++) {
    // Claim only the job about to run; an interrupted worker must not charge later jobs.
    const [job] = await store.claimJobs(new Date(), 1);
    if (!job) break;
    claimed++;
    try {
      const record = await store.findById(job.registrationId);
      if (!record) throw new Error('Registration not found.');
      await providers[job.kind](record);
      await store.finishJob(job, true);
      completed++;
    } catch {
      await store.finishJob(job, false);
      failed++;
    }
  }
  return { claimed, completed, failed };
}
