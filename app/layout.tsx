import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';
import { themeScript } from '../design-system/theme-script';

export const metadata: Metadata = {
  title: 'Max Thunberg – UX Leadership, Design Strategy och Modernisering',
  description: 'Max Thunberg, UX Leader inom Volvo Group. Fokus på UX leadership, modernisering av verktyg för ingenjörer och designbaserad förändring. Fråga mig vad som helst.',
  keywords: ['Max Thunberg', 'UX Design', 'UX Lead', 'Volvo Group', 'Design Leadership', 'UX Portfolio', 'AI Chat', 'Design Systems', 'User Experience'],
  authors: [{ name: 'Max Thunberg' }],
  creator: 'Max Thunberg',
  publisher: 'Max Thunberg',
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
  openGraph: {
    title: 'Max Thunberg – UX Leadership, Design Strategy och Modernisering',
    description: 'Max Thunberg, UX Leader inom Volvo Group. Fokus på UX leadership, modernisering av verktyg för ingenjörer och designbaserad förändring. Fråga mig vad som helst.',
    url: 'https://maxthunberg.com',
    siteName: 'Max Thunberg Portfolio',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Max Thunberg – UX Leadership, Design Strategy och Modernisering',
    description: 'Max Thunberg, UX Leader inom Volvo Group. Fokus på UX leadership, modernisering av verktyg för ingenjörer och designbaserad förändring.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Local shortcut to the design system. Imported only under `next dev`, so
  // the production build doesn't contain it at all
  const DevNav = process.env.NODE_ENV === 'development' ? (await import('../components/DevNav')).DevNav : null;
  // TEMPORARY: sliders for the gray scale's orange, also only under next dev
  const GrayTuner = process.env.NODE_ENV === 'development' ? (await import('../components/GrayTuner')).GrayTuner : null;

  return (
    // suppressHydrationWarning: browser extensions (like the Google Analytics
    // opt-out add-on) add attributes to <html> before React loads, and so
    // does the theme script (data-theme="light")
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Light mode, if chosen, before anything is painted */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* The hero photo is the first thing that should load */}
        <link rel="preload" as="image" href="/images/max-profile-warm.png" fetchPriority="high" />
      </head>
      <body>
        {children}
        {DevNav && <DevNav />}
        {GrayTuner && <GrayTuner />}
      </body>
    </html>
  );
}