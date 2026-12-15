import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Urbanist, IBM_Plex_Mono } from 'next/font/google';
import { SiteProvider } from '@/components/SiteContext';
import { CliDrawer } from '@/components/CliDrawer';
import './globals.css';
import './extensions.css';
import './portfolio.css';
import './frost.css';

const instrumentSans = Instrument_Sans({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-sd-display',
  display: 'swap',
});

const urbanist = Urbanist({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-sd-body',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ['400', '500'],
  subsets: ['latin'],
  variable: '--font-sd-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#121212',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'Sayan Deb — Software Developer',
  description:
    'Software developer portfolio of Sayan Deb. Building full-stack TypeScript web platforms, developer tooling, computer vision pipelines, and quantitative modeling tools.',
  keywords: [
    'Sayan Deb',
    'Software Developer',
    'Full Stack Developer',
    'TypeScript',
    'Next.js',
    'C++',
    'Python',
    'Vezquill',
    'ArthaDvisor',
    'GestureLite',
    'Kolkata',
  ],
  authors: [{ name: 'Sayan Deb', url: 'https://github.com/helloSayanDeb' }],
  creator: 'Sayan Deb',
  openGraph: {
    title: 'Sayan Deb — Software Developer',
    description:
      'Software developer portfolio featuring full-stack web applications, developer tooling, computer vision, and quantitative modeling.',
    type: 'website',
    locale: 'en_US',
    url: 'https://github.com/helloSayanDeb',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sayan Deb — Software Developer',
    description:
      'Portfolio of Sayan Deb — Full-stack web, developer tooling, vision, and quant systems.',
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <html
      lang="en" data-scroll-behavior="smooth" suppressHydrationWarning
      className={`${instrumentSans.variable} ${urbanist.variable} ${ibmPlexMono.variable}`}
    >
      <body className="sd">
        <script dangerouslySetInnerHTML={{__html:"try{if(localStorage.getItem('theme')==='light') document.documentElement.dataset.theme='light'}catch{}"}}/>
        <SiteProvider>
          {children}
          {modal}
          <CliDrawer />
        </SiteProvider>
      </body>
    </html>
  );
}
