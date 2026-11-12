import 'server-only';
import { getDatabase } from '../db/client';
import { createStore } from '../registration/store';
import { registrationIsOpen, readServiceConfig } from './config';
import { HttpError } from './http';

export function registrationRuntime() {
  if (!registrationIsOpen()) throw new HttpError(503, 'closed', 'Registration is not open yet. Please check back for the confirmed programme.');
  return serviceRuntime();
}
export function serviceRuntime() {
  const config = readServiceConfig();
  if (!config) throw new HttpError(503, 'unavailable', 'Registration services are temporarily unavailable. Please try again shortly.');
  return { config, store: createStore(getDatabase()) };
}
