import WebPConverter from '@/components/WebPConverter';
import AdBanner from '@/components/AdBanner';

export const metadata = {
  title: 'Convert JPG PNG to WebP Online Free - Improve Page Speed',
  description:
    'Convert JPEG and PNG images to WebP online for free. WebP files are 25–34% smaller with the same quality. Improve Google PageSpeed scores and Core Web Vitals instantly.',
};

// ─── Static data ──────────────────────────────────────────────────────────────

const PAGESPEED_METRICS = [
  {
    metric: 'Largest Contentful Paint (LCP)',
    impact: 'High',
    explanation: 'Hero and featured images are often the LCP element. WebP reduces their size, speeding up load and improving LCP scores.',
    impactColor: 'text-red-600 bg-red-50',
  },
  {
    metric: 'Total Blocking Time (TBT)',
    impact: 'Medium',
    explanation: 'Smaller images reduce network payload and mean the main thread is freed sooner, indirectly improving TBT.',
    impactColor: 'text-yellow-600 bg-yellow-50',
  },
  {
    metric: 'Cumulative Layout Shift (CLS)',
    impact: 'Low',
    explanation: 'Format conversion does not directly affect CLS — but always specify width/height attributes on img tags regardless of format.',
    impactColor: 'text-gray-500 bg-gray-100',
  },
  {
    metric: '"Serve images in next-gen formats" audit',
    impact: 'Direct fix',
    explanation: 'This Lighthouse audit flags every JPEG and PNG on your page. Converting to WebP removes the flag entirely.',
    impactColor: 'text-green-600 bg-green-50',
  },
];

const TECH_FACTS = [
  { label: 'Smaller than JPEG',    value: '25–34%', sub: 'at equivalent quality' },
  { label: 'Smaller than PNG',     value: '26%',    sub: 'lossless WebP vs PNG' },
  { label: 'Browser support',      value: '95%+',   sub: 'all modern browsers' },
  { label: 'Supports transparency', value: 'Yes',   sub: 'unlike JPEG' },
];

const FAQS = [
  {
    q: 'Will my WebP image look different from the original?',
    a: 'At 80% quality and above, the difference is invisible to most viewers. WebP uses a more efficient algorithm to represent the same visual information — it is not simply degrading the image, it is encoding it smarter.',
  },
  {
    q: 'Do all browsers support WebP?',
    a: 'All major browsers support WebP: Chrome (since 2014), Firefox (since 2019), Safari (since 2020), and Edge (Chromium, since 2020). Global coverage is above 95%. If you need to support very old browsers, use a <picture> element with a JPEG fallback.',
  },
  {
    q: 'Can WebP replace PNG for images with transparency?',
    a: 'Yes. WebP supports full alpha-channel transparency, making it a direct replacement for PNG in UI images, icons, logos, and screenshots that require transparent backgrounds. WebP lossless is typically 26% smaller than equivalent PNG.',
  },
  {
    q: 'Why does Google PageSpeed flag my JPEG images?',
    a: "Google's Lighthouse audit called 'Serve images in next-gen formats' flags every JPEG and PNG on your page. It estimates the potential savings from converting to WebP or AVIF and deducts performance points accordingly. Converting to WebP removes this flag.",
  },
  {
    q: 'Is WebP the same as AVIF?',
    a: 'No. AVIF is a newer format with even better compression than WebP (roughly 50% smaller than JPEG), but browser support is slightly lower (~90%). WebP is the safer default for broad compatibility. Use AVIF if you can serve it with a WebP fallback in a <picture> element.',
  },
  {
    q: 'How do I use WebP images on my website?',
    a: 'The simplest approach: replace existing <img src="photo.jpg"> with <img src="photo.webp">. For backwards compatibility with old browsers, wrap in a <picture> element: <picture><source srcset="photo.webp" type="image/webp"><img src="photo.jpg" alt="..."></picture>.',
  },
];

const IMPLEMENTATION_SNIPPETS = [
  {
    title: 'HTML — with JPEG fallback',
    lang: 'html',
    code: `<picture>
  <source srcset="image.webp" type="image/webp">
  <img src="image.jpg" alt="Description" width="800" height="600">
</picture>`,
  },
  {
    title: 'Next.js — automatic WebP via next/image',
    lang: 'jsx',
    code: `import Image from 'next/image';

<Image
  src="/image.jpg"
  alt="Description"
  width={800}
  height={600}
/>
{/* next/image auto-serves WebP to supported browsers */}`,
  },
  {
    title: 'CSS background — WebP with fallback',
    lang: 'css',
    code: `.hero {
  background-image: url('hero.jpg'); /* fallback */
}

@supports (background-image: url('x.webp')) {
  .hero {
    background-image: url('hero.webp');
  }
}`,
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ConvertToWebPPage() {
  return (
    <div className="max-w-5xl mx-auto px-4">

      {/* Hero */}
      <section className="pt-10 pb-8 text-center">
        <div className="inline-flex items-center gap-2 mb-4 px-3 py-1.5 bg-green-50 border border-green-200 text-green-700 text-sm font-medium rounded-full">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
          </svg>
          Recommended by Google PageSpeed Insights
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
          Convert JPG & PNG to WebP —{' '}
          <span className="text-blue-600">Smaller Files, Faster Pages</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto">
          WebP images are 25–34% smaller than JPEG and PNG at the same quality. Convert in seconds, directly in your browser.
        </p>
      </section>

      <AdBanner slot="webp-top" className="mb-8" />

      {/* Tool */}
      <section>
        <WebPConverter />
      </section>

      <AdBanner slot="webp-bottom" className="my-10" />

      {/* Key stats */}
      <section className="my-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">WebP by the Numbers</h2>
        <p className="text-gray-500 mb-6">Key facts about the WebP format and why Google recommends it for all web images.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {TECH_FACTS.map(({ label, value, sub }) => (
            <div key={label} className="flex flex-col items-center text-center p-5 bg-white border border-gray-200 rounded-2xl">
              <span className="text-3xl font-extrabold text-blue-600 mb-1">{value}</span>
              <span className="text-sm font-semibold text-gray-800 mb-0.5">{label}</span>
              <span className="text-xs text-gray-400">{sub}</span>
            </div>
          ))}
        </div>
      </section>

      {/* PageSpeed / Core Web Vitals */}
      <section className="my-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
          How WebP Improves Your PageSpeed Score
        </h2>
        <p className="text-gray-500 mb-8">
          Google&apos;s Core Web Vitals directly tie to search ranking. Images are the most impactful factor, and format is one of the easiest things to change.
        </p>

        <div className="space-y-3">
          {PAGESPEED_METRICS.map(({ metric, impact, explanation, impactColor }) => (
            <div key={metric} className="flex items-start gap-4 p-5 bg-white border border-gray-200 rounded-xl">
              <span className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap mt-0.5 ${impactColor}`}>
                {impact}
              </span>
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-1">{metric}</p>
                <p className="text-sm text-gray-500 leading-relaxed">{explanation}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <svg className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd"
              d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd" />
          </svg>
          <p className="text-sm text-amber-800">
            <strong>Important:</strong> Format alone does not guarantee a perfect PageSpeed score. Always combine WebP conversion with image compression, proper sizing (serve images at display size), and lazy loading for the best results.
          </p>
        </div>
      </section>

      {/* Implementation guide */}
      <section className="my-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Using WebP on Your Website</h2>
        <p className="text-gray-500 mb-8">
          After converting, here is how to use your WebP files in HTML, modern frameworks, and CSS.
        </p>
        <div className="space-y-4">
          {IMPLEMENTATION_SNIPPETS.map(({ title, lang, code }) => (
            <div key={title} className="rounded-2xl border border-gray-200 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 bg-gray-800">
                <span className="text-xs font-semibold text-gray-300">{title}</span>
                <span className="text-xs font-mono text-gray-500 uppercase">{lang}</span>
              </div>
              <pre className="px-5 py-4 text-xs leading-relaxed text-gray-300 bg-gray-900 overflow-x-auto">
                <code>{code}</code>
              </pre>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="my-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Frequently Asked Questions</h2>
        <p className="text-gray-500 mb-8">Common questions about WebP format and conversion.</p>
        <div className="space-y-2">
          {FAQS.map(({ q, a }) => (
            <details key={q} className="group bg-white border border-gray-200 rounded-xl overflow-hidden">
              <summary className="flex items-center justify-between px-5 py-4 cursor-pointer text-sm font-semibold text-gray-800 hover:bg-gray-50 transition-colors list-none gap-3">
                <span>{q}</span>
                <svg className="w-4 h-4 text-gray-400 shrink-0 transition-transform group-open:rotate-180"
                  fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </summary>
              <p className="px-5 pb-4 pt-1 text-sm text-gray-500 leading-relaxed border-t border-gray-100">{a}</p>
            </details>
          ))}
        </div>
      </section>

    </div>
  );
}
