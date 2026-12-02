import type { Metadata } from 'next';
import Script from 'next/script';
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { SITE, getBaseUrl } from '@/lib/site';
import { StoreProvider } from '@/components/StoreProvider';
import StorefrontShell from '@/components/StorefrontShell';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-fraunces',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const baseUrl = getBaseUrl();

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: `${SITE.name} — Golf Carts For Sale Nationwide (USA)`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    'Golf Carts For Sale',
    'street legal golf carts',
    'electric golf carts for sale',
    '6 passenger golf cart',
    'lifted golf carts',
    'lithium golf carts',
    'low speed vehicle LSV',
    'golf cart financing pay in 4',
    'gas golf carts EFI',
  ],
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: `${SITE.name} — Golf Carts For Sale Nationwide (USA)`,
    description: SITE.description,
    url: `${baseUrl}/`,
    images: [
      {
        url: '/images/hero-porchlight-cart.jpg',
        width: 1408,
        height: 768,
        alt: `${SITE.name} street-legal electric golf cart`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} — Golf Carts For Sale Nationwide (USA)`,
    description: SITE.description,
    images: ['/images/hero-porchlight-cart.jpg'],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION
      ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFICATION }
      : undefined,
  },
  alternates: {
    canonical: '/',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased" suppressHydrationWarning>
        <StoreProvider>
          <StorefrontShell>{children}</StorefrontShell>
        </StoreProvider>
        <Script src="/js/webmcp.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
