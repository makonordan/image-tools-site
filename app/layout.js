import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

// ─── Site constants ───────────────────────────────────────────────────────────

const SITE_URL  = 'https://imagesqueeze.com';
const SITE_NAME = 'ImageSqueeze';
const OG_IMAGE  = `${SITE_URL}/og-image.png`; // 1200×630 — add /public/og-image.png

// ─── Global metadata ──────────────────────────────────────────────────────────

export const metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default:  `${SITE_NAME} — Free Online Image Compressor & Resizer`,
    template: `%s | ${SITE_NAME} - Free Image Tools`,
  },

  description:
    'Free browser-based image tools. Compress JPG, PNG, and WebP images by up to 90%, resize to exact dimensions, convert to WebP, and bulk-compress multiple files. Your images never leave your device.',

  keywords: [
    'image compressor',
    'image resizer',
    'compress image online free',
    'resize image online',
    'convert jpg to webp',
    'convert png to webp',
    'bulk image compressor',
    'browser-based image tool',
    'reduce image file size',
    'free image optimizer',
  ],

  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,

  // ── Robots ──
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  // ── Open Graph ──
  openGraph: {
    type:        'website',
    locale:      'en_US',
    url:         SITE_URL,
    siteName:    SITE_NAME,
    title:       `${SITE_NAME} — Free Online Image Compressor & Resizer`,
    description: 'Compress, resize, and convert images in your browser — free, private, no upload required.',
    images: [
      {
        url:    OG_IMAGE,
        width:  1200,
        height: 630,
        alt:    `${SITE_NAME} — Free Image Tools`,
      },
    ],
  },

  // ── Twitter ──
  twitter: {
    card:        'summary_large_image',
    title:       `${SITE_NAME} — Free Online Image Compressor & Resizer`,
    description: 'Compress, resize, and convert images in your browser — free, private, no upload required.',
    images:      [OG_IMAGE],
    creator:     '@imagesqueeze',
  },

  // ── Verification placeholders ──
  verification: {
    google: 'REPLACE_WITH_GOOGLE_SITE_VERIFICATION_TOKEN',
    // yandex: 'REPLACE_WITH_YANDEX_VERIFICATION_TOKEN',
    // bing:   'REPLACE_WITH_BING_VERIFICATION_TOKEN',
  },

  // ── Canonical ──
  alternates: {
    canonical: SITE_URL,
  },
};

// ─── JSON-LD structured data ──────────────────────────────────────────────────

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE_NAME,
  url: SITE_URL,
  description: 'Free browser-based image compression and resizing tools.',
  applicationCategory: 'MultimediaApplication',
  operatingSystem: 'Web',
  browserRequirements: 'Requires a modern browser with Canvas API support.',
  inLanguage: 'en',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  featureList: [
    'Image Compression',
    'Image Resizing',
    'WebP Conversion',
    'Bulk Processing',
    'Before/After Comparison Slider',
    'Aspect Ratio Lock',
    'Output Format Selection',
    'In-Browser Processing — No Upload',
  ],
  screenshot: OG_IMAGE,
  creator: {
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
  },
};

// ─── Root layout ──────────────────────────────────────────────────────────────

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* ── Charset & viewport (Next.js injects these automatically, but explicit for clarity) ── */}
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        {/* ── JSON-LD WebApplication schema ── */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/*
         * ── Google AdSense ──────────────────────────────────────────────────
         *
         * To activate AdSense:
         *   1. Replace ca-pub-XXXXXXXXXXXXXXXX with your Publisher ID
         *      (found in AdSense > Account > Account information)
         *   2. Uncomment the <script> tag below
         *   3. Also update ADSENSE_CLIENT in components/AdBanner.js
         *   4. Set data-ad-slot values in each AdBanner instance to your
         *      individual ad unit IDs from AdSense > Ads > By ad unit
         *
         * Do NOT activate before your site is approved by AdSense —
         * clicking your own ads or loading the script before approval
         * can delay or prevent approval.
         * ────────────────────────────────────────────────────────────────────

        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
          crossOrigin="anonymous"
        />

         * ────────────────────────────────────────────────────────────────────
         */}
      </head>
      <body className={`${inter.className} bg-gray-50 text-gray-900 flex flex-col min-h-screen`}>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
