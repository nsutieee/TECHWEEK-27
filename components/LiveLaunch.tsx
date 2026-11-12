'use client';

import { useEffect, useState } from 'react';

export function remainingLaunchSeconds(timestamp: string, now: number) {
  return Math.max(0, Math.ceil((Date.parse(timestamp) - now) / 1000));
}
export default function LiveLaunch({ timestamp }: { timestamp: string }) {
  const [seconds, setSeconds] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setSeconds(remainingLaunchSeconds(timestamp, Date.now()));
    tick(); const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [timestamp]);
  return <div className="live-launch"><p>Launch: <time dateTime={timestamp}>{new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(timestamp))} IST</time></p>{seconds !== null && <p className="launch-remaining">{seconds === 0 ? 'The launch window has arrived.' : `${Math.floor(seconds / 86400)} days · ${String(Math.floor(seconds % 86400 / 3600)).padStart(2, '0')}h ${String(Math.floor(seconds % 3600 / 60)).padStart(2, '0')}m ${String(seconds % 60).padStart(2, '0')}s`}</p>}</div>;
}
