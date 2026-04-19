'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';

const NAV_LINKS = [
  { label: 'Compressor',     href: '/' },
  { label: 'Resizer',        href: '/tools/image-resizer' },
  { label: 'Bulk Compress',  href: '/tools/bulk-image-compressor' },
  { label: 'WebP Converter', href: '/tools/convert-to-webp' },
];

function CameraIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z"
      />
    </svg>
  );
}

function HamburgerIcon({ open }) {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {open ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
      )}
    </svg>
  );
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const close = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      {/* ── Announcement bar ── */}
      <div className="bg-slate-900 text-white text-xs font-medium text-center py-1.5 px-4 tracking-wide">
        🔒 100% Private — Images Never Leave Your Browser
      </div>

      {/* ── Main nav bar ── */}
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link
          href="/"
          onClick={close}
          className="flex items-center gap-2 shrink-0 group"
          aria-label="ImageSqueeze home"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white group-hover:bg-blue-700 transition-colors">
            <CameraIcon />
          </span>
          <span className="text-lg font-extrabold text-gray-900 tracking-tight">
            Image<span className="text-blue-600">Squeeze</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors
                ${isActive(href)
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            href="/blog"
            className="text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors"
          >
            Blog
          </Link>
          <Link
            href="/"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Compress Now
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <HamburgerIcon open={menuOpen} />
        </button>
      </div>

      {/* ── Mobile menu ── */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white shadow-lg">
          {/* Privacy reminder */}
          <div className="px-4 py-2.5 bg-slate-50 border-b border-gray-100">
            <p className="text-xs text-gray-500 font-medium">
              🔒 Browser-based · Nothing uploaded · Always free
            </p>
          </div>

          <nav className="px-2 py-2" aria-label="Mobile navigation">
            {NAV_LINKS.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                onClick={close}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors
                  ${isActive(href)
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-50'}`}
              >
                {label}
                {isActive(href) && (
                  <span className="ml-auto text-xs text-blue-500 font-semibold">Current</span>
                )}
              </Link>
            ))}
            <Link
              href="/blog"
              onClick={close}
              className="flex items-center px-4 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Blog
            </Link>
          </nav>

          <div className="px-4 pb-4 pt-2 border-t border-gray-100">
            <Link
              href="/"
              onClick={close}
              className="block w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold text-center rounded-xl transition-colors"
            >
              Start Compressing — Free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
