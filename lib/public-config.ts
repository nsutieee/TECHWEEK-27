import { siteConfig } from './site-config';

export function approvedHacknsutUrl(value = siteConfig.hacknsutUrl) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.toString() : null;
  } catch { return null; }
}
export function approvedLaunchAt(value = siteConfig.launchAt) {
  return /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value)) ? value : null;
}
