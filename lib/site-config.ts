export type RegistrationEvent = { id: string; name: string; rules: string; optionalPdf: boolean };

// Replace only with confirmed programme details. Preview missions are not registration events.
export const siteConfig = {
  registrationRequested: false,
  policiesReviewed: false,
  privacyContact: '',
  retentionStatement: '',
  events: [] as readonly RegistrationEvent[],
  hacknsutUrl: '',
  launchAt: '', // ISO 8601 timestamp with explicit timezone, once confirmed.
};
