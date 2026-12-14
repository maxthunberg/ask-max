import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';
import { photoPreloadScript, themeScript } from '../design-system/theme-script';
import { HERO_PHOTO } from '../components/home/photos';
import { ColorTesterPanel } from '../components/ColorTesterPanel';
import { DevNav } from '../components/DevNav';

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

  return (
    // suppressHydrationWarning: browser extensions (like the Google Analytics
    // opt-out add-on) add attributes to <html> before React loads, and so
    // does the theme script (data-theme="light")
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Light mode, if chosen, before anything is painted */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* The hero photo for this mode is the first thing that should load */}
        <script dangerouslySetInnerHTML={{ __html: photoPreloadScript(HERO_PHOTO) }} />
      </head>
      <body>
        {children}
        {/* Desktop, bottom right: the color tester and the design system */}
        <ColorTesterPanel />
        <DevNav />
      </body>
    </html>
  );
}