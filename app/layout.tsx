import './globals.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import AnalyticsConsent from '../components/AnalyticsConsent';
import { fontVariables } from './fonts';
import { siteConfig } from '../lib/site-config';

export const metadata: Metadata = {
  title: "TechWeek ’27 — The Galactic Expedition | IEEE NSUT",
  description: 'A new world of ideas awaits. Embark on TechWeek 2027, the flagship event of IEEE NSUT. Explore the expedition and discover HackNSUT: Mission Control.',
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  openGraph: {
    title: 'TechWeek ’27: Space Odyssey | IEEE NSUT',
    description: 'Explore IEEE NSUT’s Galactic Expedition. Discover TechWeek ’27 and HackNSUT: Mission Control.',
    siteName: 'TechWeek 27',
    type: 'website',
    locale: 'en_IN',
  },
  twitter: { card: 'summary_large_image', title: 'TechWeek ’27: Space Odyssey | IEEE NSUT' },
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  colorScheme: 'dark',
  themeColor: '#080b17',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en" className={fontVariables}><body>{children}<AnalyticsConsent enabled={siteConfig.policiesReviewed} /></body></html>;
}
