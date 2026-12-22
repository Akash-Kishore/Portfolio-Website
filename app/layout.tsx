import type { Metadata, Viewport } from 'next';
import { Libre_Caslon_Condensed, Vazirmatn, Viaoda_Libre } from 'next/font/google';
import { Shell } from '@/components/ui/Shell';
import { earlyArt } from '@/lib/art';
import './globals.css';

const display = Viaoda_Libre({ subsets: ['latin'], weight: '400', variable: '--display' });
const sans = Vazirmatn({ subsets: ['latin'], variable: '--sans' });
const italic = Libre_Caslon_Condensed({ subsets: ['latin'], style: 'italic', variable: '--italic' });

export const metadata: Metadata = {
  metadataBase: new URL('https://akash-kishore.netlify.app'), // Shared links need the full address of the preview picture.
  title: { default: 'Akash Kishore, quantum computing and machine learning', template: '%s | Akash Kishore' },
  description:
    'Electronics and telecom engineer with a keen interest in building and testing projects, from Arduino robots to web apps. Quantum computing is the field I love most.',
  openGraph: { type: 'website', siteName: 'Akash Kishore', locale: 'en_US' },
};
export const viewport: Viewport = { themeColor: '#110D13' };

/** Runs before paint, so returning visitors never see a flash of the loading screen. */
const skipIntro = `document.documentElement.classList.add('js');try{if(sessionStorage.getItem('intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('no-intro')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${italic.variable}`} suppressHydrationWarning>
      <body>
        {/* First in the body, not in the head: Netlify adds a comment to the head, and React then fails to match a script there. */}
        <script dangerouslySetInnerHTML={{ __html: skipIntro + earlyArt }} />
        <noscript><style>{'.intro{display:none!important}'}</style></noscript>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
