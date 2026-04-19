import ImageResizer from '@/components/ImageResizer';
import AdBanner from '@/components/AdBanner';

export const metadata = {
  title: 'Image Resizer - Resize Images Online Free | Exact Pixel Control',
  description:
    'Resize images online to exact pixel dimensions for free. Lock aspect ratio, choose px or %, use social media presets. Works in your browser — no upload required.',
};

// ─── Static data ──────────────────────────────────────────────────────────────

const PLATFORM_DIMENSIONS = [
  {
    category: 'Social Media',
    color: 'blue',
    sizes: [
      { platform: 'Instagram post',       size: '1080 × 1080 px', note: 'Square (1:1)' },
      { platform: 'Instagram story',      size: '1080 × 1920 px', note: '9:16 vertical' },
      { platform: 'Facebook cover',       size: '820 × 312 px',   note: 'Wide banner' },
      { platform: 'Twitter / X header',   size: '1500 × 500 px',  note: '3:1 wide' },
      { platform: 'Twitter / X post',     size: '1200 × 675 px',  note: '16:9' },
      { platform: 'LinkedIn cover',       size: '1584 × 396 px',  note: '4:1 wide' },
      { platform: 'YouTube thumbnail',    size: '1280 × 720 px',  note: '16:9 HD' },
      { platform: 'Pinterest pin',        size: '1000 × 1500 px', note: '2:3 vertical' },
    ],
  },
  {
    category: 'Websites & Blogs',
    color: 'green',
    sizes: [
      { platform: 'Hero / banner image',  size: '1920 × 1080 px', note: 'Full HD landscape' },
      { platform: 'Blog featured image',  size: '1200 × 630 px',  note: 'OG image standard' },
      { platform: 'Product image',        size: '800 × 800 px',   note: 'Square, zoom-friendly' },
      { platform: 'Thumbnail',            size: '400 × 300 px',   note: '4:3 compact' },
      { platform: 'Favicon source',       size: '512 × 512 px',   note: 'Min for all sizes' },
      { platform: 'OG / social preview',  size: '1200 × 630 px',  note: 'Facebook/Twitter card' },
    ],
  },
  {
    category: 'Email & Print',
    color: 'purple',
    sizes: [
      { platform: 'Email header',         size: '600 × 200 px',   note: 'Standard email width' },
      { platform: 'Email inline image',   size: '600 × 400 px',   note: '3:2 at email width' },
      { platform: 'A4 print (300 dpi)',   size: '2480 × 3508 px', note: 'Full resolution' },
      { platform: 'Letter print (300 dpi)', size: '2550 × 3300 px', note: 'US Letter' },
      { platform: 'Business card',        size: '1050 × 600 px',  note: '300 dpi standard' },
    ],
  },
];

const FAQS = [
  {
    q: 'Does resizing reduce image quality?',
    a: 'Downscaling (making an image smaller) preserves quality well. Upscaling (making it larger) will soften the image because there is no new detail to add — the browser interpolates between existing pixels. Always resize down from a high-resolution source for best results.',
  },
  {
    q: 'What does "lock aspect ratio" mean?',
    a: "Aspect ratio is the proportional relationship between width and height. Locking it means that when you change one dimension, the other updates automatically to keep the image's original proportions. Unlocking lets you set width and height independently, which will stretch or squash the image.",
  },
  {
    q: 'What is the difference between px and % resize?',
    a: 'Pixel (px) resize sets exact output dimensions. Percentage (%) resize scales relative to the original — for example, 50% of a 2000 × 1500 image produces a 1000 × 750 image. Percentage is useful when you want to uniformly scale down without calculating exact pixel values.',
  },
  {
    q: 'What size should I use for a website hero image?',
    a: 'For a full-width desktop hero, 1920 × 1080 px (Full HD) is the standard. If the image is not full-bleed, 1200 × 630 px is a good balance of quality and file size. Always compress after resizing to keep load times fast.',
  },
  {
    q: 'Can I resize to a specific file size instead of pixel dimensions?',
    a: 'Pixel dimensions and file size are related but not the same thing — file size also depends on compression and color complexity. To hit a target file size, use the Image Compressor tool after resizing, and adjust the quality slider until you reach your desired size.',
  },
  {
    q: 'Is there a maximum image size this tool can handle?',
    a: 'The tool processes images in your browser using the Canvas API, which supports up to 16,000 × 16,000 px in most modern browsers. Very large images (above 4000 px on either side) may be slow to process on lower-powered devices.',
  },
];

const COLOR_MAP = {
  blue:   { section: 'bg-blue-50 border-blue-200',   badge: 'bg-blue-100 text-blue-700', note: 'text-blue-500' },
  green:  { section: 'bg-green-50 border-green-200', badge: 'bg-green-100 text-green-700', note: 'text-green-500' },
  purple: { section: 'bg-purple-50 border-purple-200', badge: 'bg-purple-100 text-purple-700', note: 'text-purple-500' },
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ImageResizerPage() {
  return (
    <div className="max-w-5xl mx-auto px-4">

      {/* Hero */}
      <section className="pt-10 pb-8 text-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
          Image Resizer —{' '}
          <span className="text-blue-600">Exact Pixel Control, Free</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto">
          Resize any image to a precise width and height. Lock the aspect ratio, choose px or %, pick from platform presets — all in your browser.
        </p>
      </section>

      <AdBanner slot="resizer-top" className="mb-8" />

      {/* Tool */}
      <section>
        <ImageResizer />
      </section>

      <AdBanner slot="resizer-bottom" className="my-10" />

      {/* Platform dimensions reference */}
      <section className="my-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
          Standard Image Dimensions by Platform
        </h2>
        <p className="text-gray-500 mb-8">
          Use these as a reference when resizing for specific platforms. All dimensions are in pixels.
        </p>

        <div className="space-y-6">
          {PLATFORM_DIMENSIONS.map(({ category, color, sizes }) => {
            const theme = COLOR_MAP[color];
            return (
              <div key={category} className={`rounded-2xl border p-5 ${theme.section}`}>
                <h3 className="text-sm font-bold uppercase tracking-wide mb-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs ${theme.badge}`}>{category}</span>
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-black/10">
                        <th className="text-left pb-2 font-semibold text-gray-700 pr-6">Platform</th>
                        <th className="text-left pb-2 font-semibold text-gray-700 pr-6">Dimensions</th>
                        <th className="text-left pb-2 font-semibold text-gray-700">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {sizes.map(({ platform, size, note }) => (
                        <tr key={platform}>
                          <td className="py-2.5 pr-6 font-medium text-gray-800 whitespace-nowrap">{platform}</td>
                          <td className="py-2.5 pr-6 font-mono text-gray-700 whitespace-nowrap">{size}</td>
                          <td className={`py-2.5 text-xs ${theme.note}`}>{note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section className="my-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Frequently Asked Questions</h2>
        <p className="text-gray-500 mb-8">Common questions about resizing images online.</p>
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
