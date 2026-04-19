export const metadata = {
  title: 'About ImageTools',
  description: 'Learn about ImageTools — free, private, browser-based image compression and resizing tools.',
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-6">About ImageTools</h1>

      <div className="prose prose-gray max-w-none space-y-6 text-gray-600">
        <p>
          ImageTools is a free suite of browser-based image utilities. We built it because most image tools
          either require an account, upload your files to a server, or charge a fee for basic functionality.
        </p>

        <p>
          Every tool on this site runs entirely in your browser using the Web APIs available in modern browsers.
          Your images are never sent to any server — they stay on your device at all times.
        </p>

        <h2 className="text-2xl font-semibold text-gray-900 mt-8">Our Tools</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Image Compressor</strong> — Reduce file size up to 90% without visible quality loss.</li>
          <li><strong>Image Resizer</strong> — Resize images to exact pixel dimensions or by percentage.</li>
          <li><strong>Bulk Compressor</strong> — Compress dozens of images at once and download as a ZIP.</li>
          <li><strong>WebP Converter</strong> — Convert JPG and PNG files to the modern WebP format.</li>
        </ul>

        <h2 className="text-2xl font-semibold text-gray-900 mt-8">Privacy</h2>
        <p>
          We take privacy seriously. All image processing happens locally in your browser. We do not store,
          transmit, or have access to any images you process on this site.
        </p>
      </div>
    </div>
  );
}
