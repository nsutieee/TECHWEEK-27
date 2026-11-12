'use client';

import { useEffect, useState } from 'react';

export default function AnalyticsConsent({ enabled }: { enabled: boolean }) {
  const [choice, setChoice] = useState<'allowed' | 'declined' | null>(null);
  const [editing, setEditing] = useState(false);
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  useEffect(() => {
    try {
      const stored = localStorage.getItem('techweek-analytics');
      if (stored === 'allowed' || stored === 'declined') setChoice(stored);
    } catch { /* Consent remains unset when device storage is blocked. */ }
  }, []);
  useEffect(() => {
    if (!enabled || !key || !host || choice !== 'allowed') return;
    let active = true;
    let stop = () => {};
    void import('posthog-js').then(({ default: analytics }) => {
      if (!active) return;
      analytics.init(key, {
        api_host: host, persistence: 'memory', person_profiles: 'never', autocapture: false,
        capture_pageview: false, capture_pageleave: false, disable_session_recording: true,
        mask_all_text: true,
        property_denylist: ['$current_url', '$initial_current_url', '$referrer', '$initial_referrer', '$referring_domain', '$initial_referring_domain'],
      });
      analytics.opt_in_capturing({ captureEventName: false });
      analytics.capture('techweek_page_view', { page_path: location.pathname });
      const registered = () => analytics.capture('techweek_registration_completed');
      window.addEventListener('techweek:registered', registered);
      stop = () => { window.removeEventListener('techweek:registered', registered); analytics.opt_out_capturing(); };
    }).catch(() => { /* Optional analytics failure cannot break registration. */ });
    return () => { active = false; stop(); };
  }, [choice, enabled, key, host]);
  if (!enabled || !key || !host) return null;
  function choose(value: 'allowed' | 'declined') {
    setChoice(value); setEditing(false);
    try { localStorage.setItem('techweek-analytics', value); } catch { /* In-memory consent works for this visit. */ }
  }
  return <aside className="analytics-consent section-wrap" aria-label="Analytics preference">
    {choice && !editing ? <button className="text-button" onClick={() => setEditing(true)}>Analytics preference: {choice === 'allowed' ? 'allowed' : 'declined'}. Change</button> : <><p>Allow optional analytics to help improve TechWeek? Registration works either way. <a className="inline-link" href="/privacy">Privacy details</a></p><div><button className="text-button" onClick={() => choose('declined')}>Decline analytics</button><button className="text-button" onClick={() => choose('allowed')}>Allow analytics</button></div></>}
  </aside>;
}
