export default function PrivacyDisclaimer({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2 text-xs text-gray-400 ${className}`}>
      <svg className="w-3.5 h-3.5 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.955 11.955 0 003 12c0 6.628 5.373 12 12 12 6.628 0 12-5.372 12-12 0-1.953-.468-3.8-1.299-5.434A11.955 11.955 0 0112 2.964z" />
      </svg>
      <span>Processing happens entirely in your browser. Your images are never uploaded or stored.</span>
    </div>
  );
}
