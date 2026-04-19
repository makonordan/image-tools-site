import Link from 'next/link';

const TOOL_LINKS = [
  { label: 'Image Compressor', href: '/' },
  { label: 'Image Resizer',    href: '/tools/image-resizer' },
  { label: 'Bulk Compressor',  href: '/tools/bulk-image-compressor' },
  { label: 'Convert to WebP',  href: '/tools/convert-to-webp' },
];

const COMPANY_LINKS = [
  { label: 'About',          href: '/about' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Blog',           href: '/blog' },
  { label: 'Contact',        href: 'mailto:hello@imagesqueeze.app' },
];

function FooterHeading({ children }) {
  return (
    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
      {children}
    </h3>
  );
}

function FooterLink({ href, children }) {
  const isExternal = href.startsWith('mailto:') || href.startsWith('http');
  return (
    <li>
      <Link
        href={href}
        {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="text-sm text-slate-400 hover:text-white transition-colors"
      >
        {children}
      </Link>
    </li>
  );
}

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white mt-16">

      {/* ── Privacy trust bar ── */}
      <div className="border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
          {[
            { icon: '🔒', text: 'Images never leave your device' },
            { icon: '⚡', text: 'All processing runs in your browser' },
            { icon: '🚫', text: 'No account required' },
            { icon: '♾️', text: 'Free, no limits' },
          ].map(({ icon, text }) => (
            <span key={text} className="flex items-center gap-2 text-xs text-slate-400 font-medium">
              <span>{icon}</span>
              <span>{text}</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── Main footer columns ── */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">

          {/* About the tool */}
          <div className="sm:col-span-2 lg:col-span-1">
            {/* Logo */}
            <div className="flex items-center gap-2 mb-4">
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                </svg>
              </span>
              <span className="text-lg font-extrabold tracking-tight">
                Image<span className="text-blue-400">Squeeze</span>
              </span>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed mb-5">
              Free, browser-based image tools for everyone. Compress, resize, and convert images without uploading them anywhere.
            </p>

            {/* Privacy callout */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-4 h-4 text-green-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
                <span className="text-xs font-bold text-green-400 uppercase tracking-wide">Privacy Guarantee</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                All image processing happens locally in your browser. We never receive, store, or have access to your images.
              </p>
            </div>
          </div>

          {/* Tools */}
          <div>
            <FooterHeading>Tools</FooterHeading>
            <ul className="space-y-3">
              {TOOL_LINKS.map(({ label, href }) => (
                <FooterLink key={href} href={href}>{label}</FooterLink>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <FooterHeading>Company</FooterHeading>
            <ul className="space-y-3">
              {COMPANY_LINKS.map(({ label, href }) => (
                <FooterLink key={href} href={href}>{label}</FooterLink>
              ))}
            </ul>
          </div>

        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>© 2025 ImageSqueeze · Built for creators, by creators</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-slate-300 transition-colors">Privacy</Link>
            <Link href="/about"   className="hover:text-slate-300 transition-colors">About</Link>
          </div>
        </div>
      </div>

    </footer>
  );
}
