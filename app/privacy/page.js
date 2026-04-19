export const metadata = {
  title: 'Privacy Policy',
  description: 'ImageTools privacy policy — we never upload or store your images.',
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
      <p className="text-sm text-gray-400 mb-8">Last updated: April 19, 2026</p>

      <div className="prose prose-gray max-w-none text-gray-600 space-y-6">
        <h2 className="text-xl font-semibold text-gray-900">Image Processing</h2>
        <p>
          All image compression, resizing, and conversion on ImageTools is performed entirely within your
          web browser. We do not upload, transmit, or store any images you process on this site.
        </p>

        <h2 className="text-xl font-semibold text-gray-900">Analytics</h2>
        <p>
          We may use anonymized analytics (e.g., Google Analytics) to understand how visitors use the site.
          This data does not include any image files or personally identifiable information beyond standard
          browser telemetry (browser type, country, page visited).
        </p>

        <h2 className="text-xl font-semibold text-gray-900">Advertising</h2>
        <p>
          We display ads via Google AdSense to keep the service free. Google may use cookies to serve
          relevant ads. You can opt out via{' '}
          <a href="https://adssettings.google.com" className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">
            Google Ad Settings
          </a>.
        </p>

        <h2 className="text-xl font-semibold text-gray-900">Cookies</h2>
        <p>
          We use minimal cookies required for site functionality and ad serving. No cookies are used
          to track your images or processing activity.
        </p>

        <h2 className="text-xl font-semibold text-gray-900">Contact</h2>
        <p>
          For privacy-related questions, contact us at privacy@imagetools.app.
        </p>
      </div>
    </div>
  );
}
