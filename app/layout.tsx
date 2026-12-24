import type { Metadata, Viewport } from 'next';
import {
  Alexandria,
  IBM_Plex_Sans_Arabic,
  Amiri,
  Cormorant_Garamond,
  Aref_Ruqaa,
  Reem_Kufi,
  Lalezar,
  Amiri_Quran,
  Playfair_Display,
  Marcellus,
  Inter,
  El_Messiri,
  Rakkas,
  Katibeh,
  Marhey,
  Cairo,
} from 'next/font/google';
import './globals.css';

const plex = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
});

const alex = Alexandria({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-alex',
  display: 'swap',
});

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const ruqaa = Aref_Ruqaa({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-ruqaa',
  display: 'swap',
});

const kufi = Reem_Kufi({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-kufi',
  display: 'swap',
});

const lalezar = Lalezar({
  subsets: ['arabic', 'latin'],
  weight: ['400'],
  variable: '--font-lalezar',
  display: 'swap',
});

const quran = Amiri_Quran({
  subsets: ['arabic'],
  weight: ['400'],
  variable: '--font-quran',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const marcellus = Marcellus({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-marcellus',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const messiri = El_Messiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '700'],
  variable: '--font-messiri',
  display: 'swap',
});

const rakkas = Rakkas({
  subsets: ['arabic'],
  weight: ['400'],
  variable: '--font-rakkas',
  display: 'swap',
});

const katibeh = Katibeh({
  subsets: ['arabic'],
  weight: ['400'],
  variable: '--font-katibeh',
  display: 'swap',
});

const marhey = Marhey({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600'],
  variable: '--font-marhey',
  display: 'swap',
});

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '800'],
  variable: '--font-cairo',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hadyti.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'هديتي — هدية تفتح في اللحظة اللي تختارها',
    template: '%s | هديتي',
  },
  description:
    'هدية رقمية من رسالة وصور وأغنية في صفحة واحدة، تفتح في الوقت اللي تحدده انت. فودافون كاش أو إنستاباي.',
  keywords: ['هدية', 'هدايا رقمية', 'هدية عيد ميلاد', 'هديتي', 'hadyti'],
  openGraph: {
    title: 'هديتي — هدية تفتح في اللحظة اللي تختارها',
    description: 'رسالة، صور، وأغنية في صفحة واحدة تفتح في ثانية محددة.',
    url: siteUrl,
    siteName: 'هديتي',
    locale: 'ar_EG',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'هديتي', description: 'هدية رقمية تفتح في اللحظة اللي تختارها.' },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0C121E',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${plex.variable} ${alex.variable} ${amiri.variable} ${cormorant.variable} ${ruqaa.variable} ${kufi.variable} ${lalezar.variable} ${quran.variable} ${playfair.variable} ${marcellus.variable} ${inter.variable} ${messiri.variable} ${rakkas.variable} ${katibeh.variable} ${marhey.variable} ${cairo.variable}`}>
      <body className="min-h-screen bg-navy font-sans antialiased">{children}</body>
    </html>
  );
}
