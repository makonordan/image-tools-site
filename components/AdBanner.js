'use client';

import { useEffect, useRef } from 'react';

// ─── Format definitions ───────────────────────────────────────────────────────
//
// 'horizontal'  → 728×90 desktop leaderboard / 320×50 mobile banner
// 'rectangle'   → 300×250 medium rectangle (works in sidebars and in-content)
// 'auto'        → responsive (AdSense chooses best size — safest default)

const FORMAT_STYLES = {
  horizontal: {
    // Desktop: standard 728×90 leaderboard
    // Mobile:  standard 320×50 mobile banner
    wrapperClass: 'w-full flex justify-center',
    insStyle: { display: 'block', width: '100%', height: '90px' },
    mobileInsStyle: { display: 'block', width: '100%', height: '50px' },
    placeholderClass: 'w-full h-[90px] sm:h-[90px]',
    placeholderMobileClass: 'h-[50px] sm:h-[90px]',
    label: '728×90 · Mobile: 320×50',
  },
  rectangle: {
    // Standard medium rectangle — displays consistently in-content
    wrapperClass: 'flex justify-center',
    insStyle: { display: 'inline-block', width: '300px', height: '250px' },
    placeholderClass: 'w-[300px] h-[250px]',
    label: '300×250',
  },
  auto: {
    wrapperClass: 'w-full',
    insStyle: { display: 'block' },
    placeholderClass: 'w-full h-[100px]',
    label: 'Responsive',
  },
};

// ─── Dev placeholder ──────────────────────────────────────────────────────────

function Placeholder({ format }) {
  const config = FORMAT_STYLES[format] ?? FORMAT_STYLES.auto;
  return (
    <div className={`${config.placeholderMobileClass ?? config.placeholderClass} bg-gray-100 border border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-1`}>
      <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Advertisement</span>
      <span className="text-[10px] text-gray-300">{config.label}</span>
    </div>
  );
}

// ─── AdBanner ─────────────────────────────────────────────────────────────────

const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const ADSENSE_CLIENT = 'ca-pub-XXXXXXXXXXXXXXXX'; // ← Replace with your publisher ID

export default function AdBanner({
  slot,
  format = 'auto',    // 'horizontal' | 'rectangle' | 'auto'
  className = '',
}) {
  const insRef = useRef(null);

  useEffect(() => {
    if (!IS_PRODUCTION) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not loaded — silently ignore in dev/test
    }
  }, []);

  const config = FORMAT_STYLES[format] ?? FORMAT_STYLES.auto;

  return (
    <div className={`${config.wrapperClass} overflow-hidden ${className}`} aria-label="Advertisement">
      {IS_PRODUCTION ? (
        /*
         * ── AdSense tag (active in production) ──────────────────────────────
         *
         * To activate:
         *   1. Replace ADSENSE_CLIENT with your ca-pub-XXXXXXXXXXXXXXXX ID
         *   2. Set `slot` to the ad unit ID from your AdSense dashboard
         *   3. Optionally set `data-ad-format` and `data-full-width-responsive`
         *
         * For horizontal format, AdSense auto-selects 728×90 on desktop
         * and 320×50 on mobile when data-full-width-responsive is true.
         * ──────────────────────────────────────────────────────────────────
         */
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={config.insStyle}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
          {...(format === 'auto' ? {
            'data-ad-format': 'auto',
            'data-full-width-responsive': 'true',
          } : {})}
          {...(format === 'horizontal' ? {
            'data-ad-format': 'horizontal',
            'data-full-width-responsive': 'true',
          } : {})}
        />
      ) : (
        /* ── Dev/preview placeholder ─────────────────────────────────────── */
        <Placeholder format={format} />
      )}
    </div>
  );
}
