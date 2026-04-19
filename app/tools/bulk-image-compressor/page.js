import BulkCompressor from '@/components/BulkCompressor';
import AdBanner from '@/components/AdBanner';

export const metadata = {
  title: 'Bulk Image Compressor - Compress Multiple Images at Once Free',
  description:
    'Compress up to 20 images at once for free. Upload multiple JPG, PNG, or WebP files, compress them all in one click, and download as a ZIP. No account needed.',
};

// ─── Static data ──────────────────────────────────────────────────────────────

const TIME_COMPARISON = [
  { images: 5,  oneByOne: '~5 min', bulk: '~20 sec', saved: '4 min 40 sec' },
  { images: 10, oneByOne: '~10 min', bulk: '~35 sec', saved: '9 min 25 sec' },
  { images: 20, oneByOne: '~20 min', bulk: '~70 sec', saved: '18 min 50 sec' },
];

const WORKFLOW_STEPS = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
      </svg>
    ),
    title: 'Drop all your images',
    body: 'Drag multiple files at once onto the upload zone, or click to open the file picker and select several files together.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>
    ),
    title: 'Set quality and compress',
    body: 'Choose a quality level that applies to all files. Hit "Compress All" — images process sequentially to keep your browser responsive.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
      </svg>
    ),
    title: 'Download the ZIP',
    body: 'Once all files are done, download them all in a single ZIP archive — or download individual files from the table.',
  },
];

const FAQS = [
  {
    q: 'How many images can I compress at once?',
    a: 'The bulk compressor accepts up to 20 images per session. If you have more, compress in batches — download the first ZIP, clear the list, then add the next batch.',
  },
  {
    q: 'Why does it process one at a time instead of all at once?',
    a: 'Processing images in parallel would launch multiple web workers simultaneously, potentially consuming several gigabytes of RAM on large images. Sequential processing keeps the browser stable and responsive regardless of how many files you add.',
  },
  {
    q: 'Can I mix different formats (JPG and PNG) in the same batch?',
    a: 'Yes. You can add any combination of JPG, PNG, and WebP files to the queue. The output format selector applies to all files in the batch — if you choose WebP output, every image in the batch is converted to WebP.',
  },
  {
    q: 'Are my images uploaded anywhere when using bulk compression?',
    a: 'No. Like all tools on this site, bulk compression runs entirely in your browser. None of your files are transmitted to any server. The ZIP file is assembled locally in your browser before download.',
  },
  {
    q: 'What happens if one image fails to compress?',
    a: 'Failed files are marked with an "Error" status in the table. The rest of the batch continues processing. After the batch completes, you can retry failed files by clicking "Compress All" again — it only re-processes files that are still in a waiting or error state.',
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function BulkCompressorPage() {
  return (
    <div className="max-w-5xl mx-auto px-4">

      {/* Hero */}
      <section className="pt-10 pb-8 text-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
          Bulk Image Compressor —{' '}
          <span className="text-blue-600">Compress Many Images at Once</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto">
          Drop up to 20 images, compress them all in one click, and download a single ZIP. No uploads, no account, no waiting.
        </p>
      </section>

      <AdBanner slot="bulk-top" className="mb-8" />

      {/* Tool */}
      <section>
        <BulkCompressor />
      </section>

      <AdBanner slot="bulk-bottom" className="my-10" />

      {/* How it works */}
      <section className="my-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">How Bulk Compression Works</h2>
        <p className="text-gray-500 mb-8">Three steps from a folder of images to a compressed ZIP.</p>
        <div className="grid sm:grid-cols-3 gap-6">
          {WORKFLOW_STEPS.map((step, i) => (
            <div key={step.title} className="flex flex-col items-center text-center p-5 bg-white border border-gray-200 rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-4">
                {step.icon}
              </div>
              <div className="text-xs font-bold text-blue-600 uppercase tracking-wide mb-1">Step {i + 1}</div>
              <h3 className="text-sm font-bold text-gray-900 mb-2">{step.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Time savings */}
      <section className="my-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Time Saved vs. One-at-a-Time</h2>
        <p className="text-gray-500 mb-8">
          Compressing images individually means opening a tool, uploading, adjusting settings, and downloading — repeated for every file. Bulk compression does it once.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-gray-200">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Images</th>
                <th className="text-center px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">One-by-One</th>
                <th className="text-center px-5 py-3.5 text-xs font-semibold text-blue-600 uppercase tracking-wide bg-blue-50">Bulk (this tool)</th>
                <th className="text-center px-5 py-3.5 text-xs font-semibold text-green-600 uppercase tracking-wide">Time Saved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {TIME_COMPARISON.map(({ images, oneByOne, bulk, saved }) => (
                <tr key={images} className="hover:bg-gray-50/60">
                  <td className="px-5 py-3.5 font-semibold text-gray-800">{images} images</td>
                  <td className="px-5 py-3.5 text-center text-gray-500">{oneByOne}</td>
                  <td className="px-5 py-3.5 text-center font-semibold text-blue-600 bg-blue-50/40">{bulk}</td>
                  <td className="px-5 py-3.5 text-center font-semibold text-green-600">{saved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-400 mt-3">Estimates based on average processing time per image. Actual times vary by image size and device.</p>
      </section>

      {/* Use cases */}
      <section className="my-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Who Needs Bulk Image Compression?</h2>
        <p className="text-gray-500 mb-8">Any workflow that involves optimizing more than a handful of images benefits from batch processing.</p>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            {
              title: 'eCommerce product launches',
              body: 'Uploading 50 product photos to Shopify or WooCommerce uncompressed will slow your store pages and hurt conversions. Bulk compress the entire shoot before upload.',
            },
            {
              title: 'Blog and content migration',
              body: "Moving an existing site or uploading a backlog of articles? Run all the images through the bulk compressor first — don't optimize them one by one.",
            },
            {
              title: 'Real estate listings',
              body: 'Property photos from a DSLR are often 6–12 MB each. Bulk compress to under 500 KB before adding to your listing portal — pages load faster and clients see more photos.',
            },
            {
              title: 'Event and portfolio galleries',
              body: 'Photographers delivering edited sets to clients benefit enormously from batch compression. Compress the full gallery before zipping and sending.',
            },
          ].map(({ title, body }) => (
            <div key={title} className="p-5 bg-white border border-gray-200 rounded-2xl hover:border-gray-300 hover:shadow-sm transition-all">
              <h3 className="text-sm font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="my-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Frequently Asked Questions</h2>
        <p className="text-gray-500 mb-8">Common questions about bulk image compression.</p>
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
