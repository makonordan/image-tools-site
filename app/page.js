import Link from 'next/link';
import ImageCompressor from '@/components/ImageCompressor';
import AdBanner from '@/components/AdBanner';

export const metadata = {
  title: 'Image Compressor - Compress Images Online Free Without Losing Quality',
  description:
    'Compress JPG, PNG, WebP images online for free. Reduce image file size by up to 90% without visible quality loss. No upload to server — 100% private, processes in your browser.',
};

// ─── Static data ──────────────────────────────────────────────────────────────

const TOOLS = [
  {
    href: '/',
    label: 'Image Compressor',
    description: 'Compress JPG, PNG, and WebP images with a quality slider and before/after preview.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M9 9V4.5M9 9H4.5M9 9 3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5 5.25 5.25" />
      </svg>
    ),
    current: true,
  },
  {
    href: '/tools/image-resizer',
    label: 'Image Resizer',
    description: 'Resize images to exact pixel dimensions with aspect ratio lock and preset sizes.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
      </svg>
    ),
  },
  {
    href: '/tools/bulk-image-compressor',
    label: 'Bulk Compressor',
    description: 'Compress up to 20 images at once and download them all in a single ZIP file.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M6.429 9.75 2.25 12l4.179 2.25m0-4.5 5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0 4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0-5.571 3-5.571-3" />
      </svg>
    ),
  },
  {
    href: '/tools/convert-to-webp',
    label: 'JPG/PNG to WebP',
    description: 'Convert JPEG and PNG files to modern WebP format — 25–34% smaller at the same quality.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
      </svg>
    ),
  },
];

const USE_CASES = [
  {
    title: 'Bloggers & Content Creators',
    icon: '✍️',
    body: 'Slow-loading images hurt your bounce rate and SEO rankings. Compress every featured image before publishing to keep pages fast and readers engaged.',
  },
  {
    title: 'Web Developers',
    icon: '💻',
    body: "Images are the #1 cause of poor Core Web Vitals scores. Compress and convert to WebP to pass Google's PageSpeed Insights checks before shipping.",
  },
  {
    title: 'eCommerce Sellers',
    icon: '🛍️',
    body: 'Product pages with large images convert worse because they load slowly. Compressed images keep your store fast on mobile — where most shoppers browse.',
  },
  {
    title: 'Social Media Managers',
    icon: '📱',
    body: 'Social platforms re-compress your uploads and degrade quality. Start with an optimized file so the platform re-compression preserves as much detail as possible.',
  },
  {
    title: 'Email Marketers',
    icon: '📧',
    body: 'Most email clients block images over 1 MB. Compress your campaign images to stay under the threshold and land in inboxes rather than spam folders.',
  },
  {
    title: 'Students & Academics',
    icon: '🎓',
    body: 'Assignment portals and LMS platforms often cap file uploads. Compress screenshots and diagrams to meet submission limits without losing legibility.',
  },
];

const STEPS = [
  {
    n: '1',
    title: 'Select or Drop Your Image',
    body: 'Click the upload area or drag a JPG, PNG, or WebP file onto it. The image is loaded directly into your browser — nothing is sent to any server.',
  },
  {
    n: '2',
    title: 'Adjust Quality & Format',
    body: 'Use the quality slider to balance file size and visual quality. Choose JPEG, PNG, or WebP output. See savings update in real time.',
  },
  {
    n: '3',
    title: 'Download & Done',
    body: 'Click the download button to save your compressed image. The whole process takes seconds and your original file is untouched.',
  },
];

const FAQS = [
  {
    q: 'Is this image compressor really free?',
    a: 'Yes, completely free — no account, no subscription, no hidden limits. The tool is supported by ads that keep it free for everyone.',
  },
  {
    q: 'Are my images uploaded to your server?',
    a: 'No. All compression happens inside your browser using the Canvas API and Web Workers. Your images never leave your device at any point.',
  },
  {
    q: 'What image formats are supported?',
    a: 'The compressor supports JPEG (JPG), PNG, and WebP as both input and output. You can also convert between formats — for example, JPEG input with WebP output.',
  },
  {
    q: 'How much can I compress an image?',
    a: 'Typical savings range from 40% to 90% depending on the original image and quality setting. A 4 MB photo can often be reduced to under 500 KB with no visible quality difference.',
  },
  {
    q: 'Will compression make my image blurry?',
    a: 'At quality settings of 70% and above, compression artifacts are invisible to most viewers. The before/after slider lets you see the difference before downloading.',
  },
  {
    q: "What's the difference between lossy and lossless compression?",
    a: 'Lossy compression (used by JPEG and WebP) permanently removes some image data to achieve smaller files. Lossless compression (PNG) reduces file size without removing data, but achieves smaller savings. For photos, lossy is almost always the right choice.',
  },
  {
    q: 'How do I compress images for a website?',
    a: 'Upload your image, set quality to 75–85%, choose WebP output, and download. For JPEG photos aim for under 200 KB. For full-width hero images, stay under 500 KB.',
  },
  {
    q: 'What image format is best for web?',
    a: 'WebP is the best format for the web — it is 25–34% smaller than JPEG at equivalent quality, supports transparency like PNG, and is supported by 95%+ of browsers.',
  },
  {
    q: 'Can I compress multiple images at once?',
    a: 'Yes — use the Bulk Image Compressor tool to upload up to 20 images, compress them all in one click, and download as a ZIP file.',
  },
  {
    q: 'How do I compress images for email?',
    a: 'Most email clients flag images over 1 MB and some clients block them entirely. Aim for under 500 KB per image. Use JPEG or WebP and set quality to around 70–80%.',
  },
];

const COMPETITORS = [
  {
    tool: 'ImageTools (this)',
    privacy: '✅ 100% browser',
    freeLimit: '✅ Unlimited',
    formats: '✅ JPG, PNG, WebP',
    bulk: '✅ Up to 20',
    browserBased: '✅ Yes',
    highlight: true,
  },
  {
    tool: 'TinyPNG',
    privacy: '❌ Uploads to server',
    freeLimit: '⚠️ 20/month',
    formats: '⚠️ PNG, JPG only',
    bulk: '⚠️ Limited',
    browserBased: '❌ No',
  },
  {
    tool: 'Squoosh',
    privacy: '✅ Browser-based',
    freeLimit: '✅ Unlimited',
    formats: '✅ Many formats',
    bulk: '❌ One at a time',
    browserBased: '✅ Yes',
  },
  {
    tool: 'Compressor.io',
    privacy: '❌ Uploads to server',
    freeLimit: '⚠️ 10 MB max',
    formats: '⚠️ JPG, PNG, WebP',
    bulk: '❌ No',
    browserBased: '❌ No',
  },
  {
    tool: 'iLoveIMG',
    privacy: '❌ Uploads to server',
    freeLimit: '⚠️ 2 files/task',
    formats: '✅ Many formats',
    bulk: '✅ Yes',
    browserBased: '❌ No',
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeading({ children }) {
  return (
    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{children}</h2>
  );
}

function SectionSubtext({ children }) {
  return <p className="text-gray-500 mb-8 max-w-2xl">{children}</p>;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <div className="max-w-5xl mx-auto px-4">

      {/* ── 1. Hero ── */}
      <section className="pt-10 pb-8 text-center">
        <div className="inline-flex items-center gap-4 mb-5 flex-wrap justify-center">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full">
            🔒 100% Private
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-full">
            ⚡ Instant Processing
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 leading-tight mb-4 max-w-3xl mx-auto">
          Compress Images Free —<br className="hidden sm:block" />
          <span className="text-blue-600">Instant, Private, No Upload Needed</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto">
          Your images never leave your device. All compression happens directly in your browser — fast, free, and completely private.
        </p>
      </section>

      {/* ── 2. Top ad ── */}
      <AdBanner slot="homepage-top" className="mb-8" />

      {/* ── 3. Main tool ── */}
      <section id="compressor">
        <ImageCompressor />
      </section>

      {/* ── 4. Bottom ad ── */}
      <AdBanner slot="homepage-mid" className="my-10" />

      {/* ── 5. Privacy trust callout ── */}
      <section className="my-12">
        <div className="rounded-2xl border border-gray-200 overflow-hidden">
          <div className="bg-gray-900 px-6 py-5">
            <h2 className="text-xl font-bold text-white mb-1">Why privacy matters with image tools</h2>
            <p className="text-gray-400 text-sm">Most online image tools work very differently from this one.</p>
          </div>
          <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
            {/* Other tools */}
            <div className="p-6 bg-red-50">
              <p className="text-sm font-semibold text-red-700 uppercase tracking-wide mb-4">Most tools</p>
              <ol className="space-y-3">
                {[
                  'You select your image',
                  'File uploads to their server',
                  'Their server compresses it',
                  'You download the result',
                  '⚠️ Your file is stored on their server',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <span className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0
                      ${i === 4 ? 'bg-red-500 text-white' : 'bg-red-200 text-red-700'}`}>
                      {i === 4 ? '!' : i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            {/* This tool */}
            <div className="p-6 bg-green-50">
              <p className="text-sm font-semibold text-green-700 uppercase tracking-wide mb-4">This tool</p>
              <ol className="space-y-3">
                {[
                  'You select your image',
                  'Browser compresses it locally',
                  'You download the result',
                  '✅ Nothing sent anywhere. Ever.',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <span className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0
                      ${i === 3 ? 'bg-green-600 text-white' : 'bg-green-200 text-green-700'}`}>
                      {i === 3 ? '✓' : i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
              <div className="mt-5 pt-4 border-t border-green-200">
                <p className="text-xs text-green-700 font-medium">
                  Verified: open your browser Network tab while using this tool — you will see zero image data transmitted.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. Tools grid ── */}
      <section className="my-12">
        <SectionHeading>All Free Image Tools</SectionHeading>
        <SectionSubtext>Everything you need to optimize images for the web — all browser-based, all free.</SectionSubtext>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className={`group flex flex-col gap-3 p-5 rounded-2xl border transition-all
                ${tool.current
                  ? 'border-blue-300 bg-blue-50 ring-1 ring-blue-200'
                  : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm'}`}
            >
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center
                ${tool.current ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors'}`}>
                {tool.icon}
              </span>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-gray-900">{tool.label}</span>
                  {tool.current && (
                    <span className="text-xs font-medium text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">Current</span>
                  )}
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">{tool.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 7. Use cases ── */}
      <section className="my-12">
        <SectionHeading>Who Uses Image Compression?</SectionHeading>
        <SectionSubtext>From individual creators to development teams, fast images matter for everyone.</SectionSubtext>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {USE_CASES.map((uc) => (
            <div key={uc.title} className="p-5 bg-white border border-gray-200 rounded-2xl hover:border-gray-300 hover:shadow-sm transition-all">
              <div className="text-2xl mb-3">{uc.icon}</div>
              <h3 className="text-sm font-bold text-gray-900 mb-2">{uc.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{uc.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 8. How it works ── */}
      <section className="my-12">
        <SectionHeading>How It Works</SectionHeading>
        <SectionSubtext>Three steps, a few seconds, done. No account, no waiting.</SectionSubtext>
        <div className="grid sm:grid-cols-3 gap-6 relative">
          {/* Connector line (desktop only) */}
          <div className="hidden sm:block absolute top-8 left-[calc(16.7%+1rem)] right-[calc(16.7%+1rem)] h-px bg-gray-200" />

          {STEPS.map((step) => (
            <div key={step.n} className="flex flex-col items-center text-center relative">
              <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl font-extrabold mb-4 shadow-md relative z-10">
                {step.n}
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">{step.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 9. FAQ ── */}
      <section className="my-12">
        <SectionHeading>Frequently Asked Questions</SectionHeading>
        <SectionSubtext>Everything you need to know about browser-based image compression.</SectionSubtext>
        <div className="space-y-2">
          {FAQS.map(({ q, a }) => (
            <details key={q} className="group bg-white border border-gray-200 rounded-xl overflow-hidden">
              <summary className="flex items-center justify-between px-5 py-4 cursor-pointer text-sm font-semibold text-gray-800 hover:bg-gray-50 transition-colors list-none gap-3">
                <span>{q}</span>
                <svg
                  className="w-4 h-4 text-gray-400 shrink-0 transition-transform group-open:rotate-180"
                  fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </summary>
              <p className="px-5 pb-4 pt-1 text-sm text-gray-500 leading-relaxed border-t border-gray-100">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── 10. Competitor comparison ── */}
      <section className="my-12">
        <SectionHeading>How We Compare</SectionHeading>
        <SectionSubtext>See how ImageTools stacks up against the most popular image compression websites.</SectionSubtext>
        <div className="overflow-x-auto rounded-2xl border border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide bg-gray-50">
                  Tool
                </th>
                {['Privacy', 'Free Limit', 'Formats', 'Bulk Support', 'Browser-Based'].map((h) => (
                  <th key={h} className="px-4 py-3.5 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide bg-gray-50 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {COMPETITORS.map((row) => (
                <tr
                  key={row.tool}
                  className={row.highlight ? 'bg-blue-50' : 'hover:bg-gray-50/60 transition-colors'}
                >
                  <td className="px-5 py-3.5 font-semibold whitespace-nowrap">
                    <span className={row.highlight ? 'text-blue-700' : 'text-gray-700'}>
                      {row.tool}
                    </span>
                    {row.highlight && (
                      <span className="ml-2 text-xs font-medium text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">You are here</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-center text-gray-600 whitespace-nowrap">{row.privacy}</td>
                  <td className="px-4 py-3.5 text-center text-gray-600 whitespace-nowrap">{row.freeLimit}</td>
                  <td className="px-4 py-3.5 text-center text-gray-600 whitespace-nowrap">{row.formats}</td>
                  <td className="px-4 py-3.5 text-center text-gray-600 whitespace-nowrap">{row.bulk}</td>
                  <td className="px-4 py-3.5 text-center text-gray-600 whitespace-nowrap">{row.browserBased}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-400 mt-3 text-center">
          Comparison based on publicly available information as of 2025. Features may change.
        </p>
      </section>

      {/* Final ad slot */}
      <AdBanner slot="homepage-bottom" className="my-10" />

    </div>
  );
}
