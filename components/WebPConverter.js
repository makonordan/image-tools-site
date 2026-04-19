'use client';

import { useCallback, useRef, useState } from 'react';
import PrivacyDisclaimer from './PrivacyDisclaimer';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png'];
const ACCEPTED_LABEL = 'JPG or PNG';

const FORMAT_LABELS = {
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
};

const COMPARISON_TABLE = [
  {
    feature: 'Typical file size',
    webp: '🏆 Smallest',
    jpeg: 'Medium',
    png: 'Largest',
  },
  {
    feature: 'Lossy compression',
    webp: '✓ Yes',
    jpeg: '✓ Yes',
    png: '✗ No',
  },
  {
    feature: 'Lossless compression',
    webp: '✓ Yes',
    jpeg: '✗ No',
    png: '✓ Yes',
  },
  {
    feature: 'Transparency (alpha)',
    webp: '✓ Yes',
    jpeg: '✗ No',
    png: '✓ Yes',
  },
  {
    feature: 'Browser support',
    webp: '95%+ modern browsers',
    jpeg: '100% universal',
    png: '100% universal',
  },
  {
    feature: 'Google PageSpeed',
    webp: '🏆 Recommended',
    jpeg: '⚠ Flagged',
    png: '⚠ Flagged',
  },
  {
    feature: 'Best use case',
    webp: 'All web images',
    jpeg: 'Photos (legacy)',
    png: 'Icons, screenshots',
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function savingsPct(original, compressed) {
  if (!original || !compressed || compressed >= original) return 0;
  return Math.round(((original - compressed) / original) * 100);
}

// Converts a File to WebP via canvas and returns { blob, url }.
// Returns null if the browser's canvas doesn't support WebP output.
function convertToWebP(file, quality) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not load image. The file may be corrupted.'));
    };

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext('2d');
      // Fill white background first — important for JPEG→WebP where the
      // source has no alpha channel. Prevents transparent artifacts in
      // browsers that draw a black default background onto the canvas.
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('WebP conversion failed. Your browser may not support WebP output.'));
            return;
          }
          const url = URL.createObjectURL(blob);
          resolve({ blob, url, width: img.naturalWidth, height: img.naturalHeight });
        },
        'image/webp',
        quality / 100
      );
    };

    img.src = objectUrl;
  });
}

// ─── Drop zone ────────────────────────────────────────────────────────────────

function DropZone({ onFile, onError }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const dragCounter = useRef(0);

  const validate = useCallback(
    (file) => {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        onError(`"${file.name}" is not a JPG or PNG file. WebP files are already in the right format.`);
        return false;
      }
      return true;
    },
    [onError]
  );

  const handleFile = useCallback(
    (file) => { if (validate(file)) onFile(file); },
    [validate, onFile]
  );

  const onDragEnter = (e) => { e.preventDefault(); dragCounter.current += 1; if (dragCounter.current === 1) setDragging(true); };
  const onDragOver = (e) => e.preventDefault();
  const onDragLeave = (e) => { e.preventDefault(); dragCounter.current -= 1; if (dragCounter.current === 0) setDragging(false); };
  const onDrop = (e) => {
    e.preventDefault();
    dragCounter.current = 0;
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };
  const onInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`relative flex flex-col items-center justify-center w-full rounded-2xl px-8 py-12 cursor-pointer
        transition-all duration-150 select-none outline-none
        focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
        ${dragging
          ? 'border-2 border-solid border-blue-500 bg-blue-50'
          : 'border-2 border-dashed border-gray-300 bg-white hover:border-blue-400 hover:bg-gray-50'
        }`}
    >
      <input ref={inputRef} type="file" accept={ACCEPTED_TYPES.join(',')} className="sr-only" onChange={onInputChange} tabIndex={-1} />

      <div className={`mb-4 rounded-2xl p-4 transition-colors ${dragging ? 'bg-blue-100' : 'bg-gray-100'}`}>
        {/* WebP badge icon */}
        <div className="relative">
          <svg className={`w-10 h-10 ${dragging ? 'text-blue-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M13.5 12h.008v.008H13.5V12zm0 0h.008v.008H13.5V12zm-4.5 3.75H18M3.375 4.5C2.339 4.5 1.5 5.34 1.5 6.375v11.25c0 1.035.84 1.875 1.875 1.875h17.25c1.035 0 1.875-.84 1.875-1.875V6.375C22.5 5.34 21.66 4.5 20.625 4.5H3.375z" />
          </svg>
          <span className="absolute -top-1 -right-2 text-[9px] font-bold bg-green-500 text-white px-1 rounded">
            WebP
          </span>
        </div>
      </div>

      <p className="text-base font-semibold text-gray-700 mb-1">
        {dragging ? 'Release to convert' : 'Drop a JPG or PNG to convert'}
      </p>
      {!dragging && (
        <p className="text-sm text-gray-400 mb-3">
          or <span className="text-blue-600 font-medium">click to browse</span>
        </p>
      )}
      <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
        Accepts {ACCEPTED_LABEL} · Converts to WebP in your browser
      </span>

      {dragging && (
        <span className="absolute inset-0 rounded-2xl ring-4 ring-blue-300 ring-opacity-40 animate-pulse pointer-events-none" />
      )}
    </div>
  );
}

// ─── Format summary pill ──────────────────────────────────────────────────────

function ConversionSummary({ original, converted }) {
  if (!original || !converted) return null;
  const fromFmt = FORMAT_LABELS[original.file.type] ?? 'Image';
  const pct = savingsPct(original.file.size, converted.blob.size);
  const grew = converted.blob.size >= original.file.size;

  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-medium
      ${grew ? 'bg-amber-50 border border-amber-200' : 'bg-green-50 border border-green-200'}`}>
      <span className="text-gray-600">
        {fromFmt}{' '}
        <span className="font-semibold text-gray-800">{formatBytes(original.file.size)}</span>
      </span>
      <svg className={`w-4 h-4 shrink-0 ${grew ? 'text-amber-400' : 'text-green-500'}`} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
      </svg>
      <span className={grew ? 'text-gray-600' : 'text-green-700'}>
        WebP{' '}
        <span className="font-semibold">{formatBytes(converted.blob.size)}</span>
      </span>
      {!grew && pct > 0 && (
        <span className="ml-1 px-2.5 py-0.5 bg-green-600 text-white text-xs font-bold rounded-full">
          {pct}% smaller
        </span>
      )}
      {grew && (
        <span className="ml-1 px-2.5 py-0.5 bg-amber-500 text-white text-xs font-bold rounded-full">
          File grew — lower quality or use PNG input
        </span>
      )}
    </div>
  );
}

// ─── Comparison table ─────────────────────────────────────────────────────────

function ComparisonTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-40">
              Feature
            </th>
            <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide bg-green-50 text-green-700">
              WebP
            </th>
            <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
              JPEG
            </th>
            <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
              PNG
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {COMPARISON_TABLE.map((row) => (
            <tr key={row.feature} className="hover:bg-gray-50/60 transition-colors">
              <td className="px-5 py-3 text-gray-600 font-medium whitespace-nowrap">{row.feature}</td>
              <td className="px-5 py-3 text-center text-green-700 font-medium bg-green-50/40">{row.webp}</td>
              <td className="px-5 py-3 text-center text-gray-500">{row.jpeg}</td>
              <td className="px-5 py-3 text-center text-gray-500">{row.png}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function WebPConverter() {
  const [original, setOriginal] = useState(null);    // { file, url }
  const [converted, setConverted] = useState(null);  // { blob, url, width, height }
  const [quality, setQuality] = useState(85);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState('');

  const debounceTimer = useRef(null);
  const trackedUrls = useRef([]);

  const trackUrl = (url) => { trackedUrls.current.push(url); return url; };

  const runConvert = useCallback(async (file, q) => {
    setIsConverting(true);
    setError('');
    setConverted(null);
    try {
      const result = await convertToWebP(file, q);
      trackUrl(result.url);
      setConverted(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsConverting(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFile = useCallback(async (file) => {
    clearTimeout(debounceTimer.current);
    setError('');
    setConverted(null);

    const url = URL.createObjectURL(file);
    trackUrl(url);
    setOriginal({ file, url });
    await runConvert(file, quality);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality, runConvert]);

  const onQualityChange = (val) => {
    setQuality(val);
    if (!original) return;
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => runConvert(original.file, val), 400);
  };

  const download = () => {
    if (!converted || !original) return;
    const a = document.createElement('a');
    a.href = converted.url;
    a.download = original.file.name.replace(/\.[^.]+$/, '') + '.webp';
    a.click();
  };

  const reset = () => {
    clearTimeout(debounceTimer.current);
    trackedUrls.current.forEach(URL.revokeObjectURL);
    trackedUrls.current = [];
    setOriginal(null);
    setConverted(null);
    setError('');
    setQuality(85);
  };

  const pct = savingsPct(original?.file.size, converted?.blob.size);

  return (
    <div className="space-y-6">
      {/* Drop zone — hides after file loaded */}
      {!original && (
        <DropZone onFile={handleFile} onError={setError} />
      )}

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
          <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-4.75a.75.75 0 001.5 0v-4.5a.75.75 0 00-1.5 0v4.5zm.75-7a.75.75 0 100 1.5.75.75 0 000-1.5z"
              clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      {/* Converter panel */}
      {original && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

          {/* Quality control */}
          <div className="p-5 border-b border-gray-100 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">WebP Quality</label>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full
                ${quality >= 80 ? 'bg-green-100 text-green-700'
                  : quality >= 50 ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-orange-100 text-orange-700'}`}>
                {quality}%{quality >= 80 ? ' — High' : quality >= 50 ? ' — Balanced' : ' — Small'}
              </span>
            </div>
            <input
              type="range" min={1} max={100} value={quality}
              onChange={(e) => onQualityChange(Number(e.target.value))}
              disabled={isConverting}
              className="w-full accent-blue-600 disabled:opacity-50"
            />
            <div className="flex justify-between text-xs text-gray-400 select-none">
              <span>Smaller file</span>
              <span>Better quality</span>
            </div>
          </div>

          {/* Converting spinner */}
          {isConverting && (
            <div className="px-5 py-4 bg-blue-50 border-b border-blue-100 flex items-center gap-3">
              <svg className="w-4 h-4 text-blue-600 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              <span className="text-sm text-blue-700 font-medium">Converting to WebP…</span>
            </div>
          )}

          <div className="p-5 space-y-5">
            {/* Conversion summary line */}
            {converted && !isConverting && (
              <ConversionSummary original={original} converted={converted} />
            )}

            {/* Side-by-side preview */}
            {converted && !isConverting && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Original · {FORMAT_LABELS[original.file.type] ?? 'Image'}
                    </span>
                    <span className="text-xs text-gray-400">{formatBytes(original.file.size)}</span>
                  </div>
                  <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-video flex items-center justify-center">
                    <img
                      src={original.url}
                      alt="Original"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-green-600 uppercase tracking-wide">
                      Converted · WebP
                    </span>
                    <span className="text-xs text-green-600 font-medium">{formatBytes(converted.blob.size)}</span>
                  </div>
                  <div className="rounded-xl overflow-hidden border border-green-200 bg-gray-50 aspect-video flex items-center justify-center">
                    <img
                      src={converted.url}
                      alt="WebP output"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Image dimensions */}
            {converted && !isConverting && (
              <p className="text-xs text-center text-gray-400">
                Dimensions: {converted.width} × {converted.height}px · No resizing applied
              </p>
            )}

            {/* Placeholder while converting */}
            {isConverting && (
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-video flex items-center justify-center">
                  <img src={original.url} alt="Original" className="max-w-full max-h-full object-contain opacity-50" />
                </div>
                <div className="rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 aspect-video flex items-center justify-center">
                  <span className="text-xs text-blue-400">Converting…</span>
                </div>
              </div>
            )}

            {/* Download button */}
            {converted && !isConverting && (
              <button
                onClick={download}
                className="w-full py-3.5 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold text-base rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Download as WebP
                {converted && (
                  <span className="font-normal text-green-200 text-sm">
                    ({formatBytes(converted.blob.size)}{pct > 0 ? ` · ${pct}% saved` : ''})
                  </span>
                )}
              </button>
            )}

            {/* Convert another */}
            {converted && !isConverting && (
              <button
                onClick={reset}
                className="w-full py-2.5 bg-white hover:bg-gray-50 text-gray-600 font-medium text-sm rounded-xl border border-gray-300 transition-colors"
              >
                Convert Another Image
              </button>
            )}
          </div>
        </div>
      )}

      <PrivacyDisclaimer />

      {/* Educational section */}
      <div className="space-y-6 pt-2">
        {/* Why WebP blurb */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex gap-4">
          <div className="shrink-0 w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-blue-900 mb-1">
              WebP images load 25–34% faster than JPEG and PNG
            </h3>
            <p className="text-sm text-blue-700 leading-relaxed">
              Google recommends WebP for all web images and PageSpeed Insights
              actively deducts performance points for JPEG and PNG files.
              Switching to WebP is one of the fastest wins for Core Web Vitals scores.
            </p>
          </div>
        </div>

        {/* Comparison table */}
        <div>
          <h3 className="text-base font-semibold text-gray-800 mb-3">
            WebP vs JPEG vs PNG — Format Comparison
          </h3>
          <ComparisonTable />
        </div>

        {/* FAQ */}
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-gray-800">Common Questions</h3>
          {[
            {
              q: 'Will WebP look different from my original image?',
              a: 'At 80%+ quality, WebP is visually indistinguishable from JPEG. The compression algorithm is simply more efficient, not lower quality.',
            },
            {
              q: 'Do all browsers support WebP?',
              a: 'Yes — Chrome, Firefox, Safari (since 2020), Edge, and Opera all support WebP. It covers 95%+ of global browser usage.',
            },
            {
              q: 'Can WebP handle transparency like PNG?',
              a: 'Yes. WebP supports full alpha-channel transparency, making it a suitable replacement for both JPEG (photos) and PNG (icons, UI elements).',
            },
            {
              q: 'Is my image uploaded to a server?',
              a: 'No. The entire conversion happens in your browser using the Canvas API. Your image never leaves your device.',
            },
          ].map(({ q, a }) => (
            <details key={q} className="group bg-white border border-gray-200 rounded-xl overflow-hidden">
              <summary className="flex items-center justify-between px-5 py-4 cursor-pointer text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors list-none">
                {q}
                <svg className="w-4 h-4 text-gray-400 transition-transform group-open:rotate-180 shrink-0 ml-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </summary>
              <p className="px-5 pb-4 text-sm text-gray-500 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
