'use client';

import { useCallback, useRef, useState } from 'react';
import ImageDropZone from './ImageDropZone';
import PrivacyDisclaimer from './PrivacyDisclaimer';

// ─── Constants ────────────────────────────────────────────────────────────────

const FORMAT_OPTIONS = [
  { value: 'jpeg', label: 'JPEG', ext: 'jpg', mime: 'image/jpeg', supportsQuality: true },
  { value: 'png',  label: 'PNG',  ext: 'png', mime: 'image/png',  supportsQuality: false },
  { value: 'webp', label: 'WebP', ext: 'webp', mime: 'image/webp', supportsQuality: true },
];

const PRESETS = [
  { label: 'Full HD',        w: 1920, h: 1080, icon: '🖥' },
  { label: 'HD',             w: 1280, h: 720,  icon: '📺' },
  { label: '800×600',        w: 800,  h: 600,  icon: '🖼' },
  { label: 'Square',         w: 1000, h: 1000, icon: '⬜' },
  { label: 'Instagram',      w: 1080, h: 1080, icon: '📷' },
  { label: 'Twitter header', w: 1500, h: 500,  icon: '🐦' },
];

const MIN_DIM = 1;
const MAX_DIM = 16000;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatBytes(bytes) {
  if (!bytes) return '—';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function clampDim(val) {
  const n = Math.round(Number(val));
  return Math.min(MAX_DIM, Math.max(MIN_DIM, isNaN(n) ? MIN_DIM : n));
}

// Convert a px value to percent of the original dimension, and vice versa.
function pxToPct(px, original) {
  return Math.round((px / original) * 100);
}
function pctToPx(pct, original) {
  return Math.round((pct / 100) * original);
}

// Draw to canvas and return a Blob promise.
function resizeViaCanvas(imageUrl, targetW, targetH, mime, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error('Could not load image for resizing.'));
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width  = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');

      // White background prevents transparent artifacts on JPEG output.
      if (mime === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetW, targetH);
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetW, targetH);

      canvas.toBlob(
        (blob) => {
          if (!blob) reject(new Error('Canvas export failed.'));
          else resolve(blob);
        },
        mime,
        quality / 100
      );
    };
    img.src = imageUrl;
  });
}

// ─── Lock icon ────────────────────────────────────────────────────────────────

function LockIcon({ locked }) {
  return locked ? (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
  );
}

// ─── Chain connector between W/H inputs ──────────────────────────────────────

function ChainConnector({ locked, onToggle }) {
  return (
    <div className="flex flex-col items-center gap-0.5 self-end pb-1.5">
      <div className={`w-px h-4 ${locked ? 'bg-blue-300' : 'bg-gray-200'}`} />
      <button
        type="button"
        onClick={onToggle}
        title={locked ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
        className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-colors
          ${locked
            ? 'border-blue-400 bg-blue-50 text-blue-600 hover:bg-blue-100'
            : 'border-gray-300 bg-white text-gray-400 hover:border-gray-400 hover:text-gray-600'}`}
      >
        <LockIcon locked={locked} />
      </button>
      <div className={`w-px h-4 ${locked ? 'bg-blue-300' : 'bg-gray-200'}`} />
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ImageResizer() {
  const [originalFile, setOriginalFile]           = useState(null);
  const [originalUrl, setOriginalUrl]             = useState('');
  const [originalDimensions, setOriginalDimensions] = useState(null); // { width, height }
  const [targetWidth, setTargetWidth]             = useState('');
  const [targetHeight, setTargetHeight]           = useState('');
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);
  const [unit, setUnit]                           = useState('px');  // 'px' | 'percent'
  const [outputFormat, setOutputFormat]           = useState('jpeg');
  const [quality, setQuality]                     = useState(90);
  const [isProcessing, setIsProcessing]           = useState(false);
  const [resizedBlob, setResizedBlob]             = useState(null);
  const [resizedUrl, setResizedUrl]               = useState('');
  const [resizedDimensions, setResizedDimensions] = useState(null);
  const [error, setError]                         = useState('');

  const aspectRatio = useRef(1); // naturalWidth / naturalHeight
  const trackedUrls = useRef([]);

  const trackUrl = (url) => { trackedUrls.current.push(url); return url; };

  // ── File load ──
  const handleFileSelect = useCallback((file) => {
    trackedUrls.current.forEach(URL.revokeObjectURL);
    trackedUrls.current = [];
    setError('');
    setResizedBlob(null);
    setResizedUrl('');
    setResizedDimensions(null);

    const url = trackUrl(URL.createObjectURL(file));
    const img = new Image();
    img.onerror = () => setError('Could not read image dimensions.');
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      aspectRatio.current = w / h;
      setOriginalFile(file);
      setOriginalUrl(url);
      setOriginalDimensions({ width: w, height: h });
      setTargetWidth(unit === 'px' ? String(w) : '100');
      setTargetHeight(unit === 'px' ? String(h) : '100');
    };
    img.src = url;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit]);

  // ── Dimension inputs ──
  // When unit === 'percent', inputs show the % value; internally we always
  // store the display value as a string — px conversion happens at resize time.

  const resolvedPx = useCallback(() => {
    if (!originalDimensions) return { w: 0, h: 0 };
    if (unit === 'px') {
      return { w: clampDim(targetWidth), h: clampDim(targetHeight) };
    }
    return {
      w: pctToPx(clampDim(targetWidth), originalDimensions.width),
      h: pctToPx(clampDim(targetHeight), originalDimensions.height),
    };
  }, [unit, targetWidth, targetHeight, originalDimensions]);

  const onWidthChange = (val) => {
    setTargetWidth(val);
    if (!maintainAspectRatio || !val) return;
    if (unit === 'px') {
      setTargetHeight(String(Math.round(Number(val) / aspectRatio.current)));
    } else {
      setTargetHeight(val); // percent: both axes scale equally when locked
    }
  };

  const onHeightChange = (val) => {
    setTargetHeight(val);
    if (!maintainAspectRatio || !val) return;
    if (unit === 'px') {
      setTargetWidth(String(Math.round(Number(val) * aspectRatio.current)));
    } else {
      setTargetWidth(val);
    }
  };

  // ── Unit toggle ──
  const switchUnit = (newUnit) => {
    if (!originalDimensions || newUnit === unit) return;
    // Convert current display values to the new unit.
    if (newUnit === 'percent') {
      setTargetWidth(String(pxToPct(clampDim(targetWidth), originalDimensions.width)));
      setTargetHeight(String(pxToPct(clampDim(targetHeight), originalDimensions.height)));
    } else {
      setTargetWidth(String(pctToPx(clampDim(targetWidth), originalDimensions.width)));
      setTargetHeight(String(pctToPx(clampDim(targetHeight), originalDimensions.height)));
    }
    setUnit(newUnit);
  };

  // ── Presets ──
  const applyPreset = (w, h) => {
    setMaintainAspectRatio(false);
    if (unit === 'percent' && originalDimensions) {
      setTargetWidth(String(pxToPct(w, originalDimensions.width)));
      setTargetHeight(String(pxToPct(h, originalDimensions.height)));
    } else {
      setTargetWidth(String(w));
      setTargetHeight(String(h));
    }
    setResizedBlob(null);
    setResizedUrl('');
    setResizedDimensions(null);
  };

  // ── Resize ──
  const runResize = async () => {
    if (!originalFile || !originalUrl) return;
    const { w, h } = resolvedPx();
    if (w < MIN_DIM || h < MIN_DIM) {
      setError('Dimensions must be at least 1 × 1 px.');
      return;
    }
    if (w > MAX_DIM || h > MAX_DIM) {
      setError(`Maximum dimension is ${MAX_DIM.toLocaleString()} px.`);
      return;
    }

    setIsProcessing(true);
    setError('');
    setResizedBlob(null);
    setResizedUrl('');
    setResizedDimensions(null);

    const fmt = FORMAT_OPTIONS.find((f) => f.value === outputFormat) ?? FORMAT_OPTIONS[0];
    try {
      const blob = await resizeViaCanvas(originalUrl, w, h, fmt.mime, fmt.supportsQuality ? quality : 100);
      const url = trackUrl(URL.createObjectURL(blob));
      setResizedBlob(blob);
      setResizedUrl(url);
      setResizedDimensions({ width: w, height: h });
    } catch (err) {
      setError(err.message ?? 'Resize failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // ── Download ──
  const download = () => {
    if (!resizedBlob || !originalFile) return;
    const fmt = FORMAT_OPTIONS.find((f) => f.value === outputFormat) ?? FORMAT_OPTIONS[0];
    const base = originalFile.name.replace(/\.[^.]+$/, '');
    const a = document.createElement('a');
    a.href = resizedUrl;
    a.download = `${base}-${resizedDimensions.width}x${resizedDimensions.height}.${fmt.ext}`;
    a.click();
  };

  // ── Reset ──
  const reset = () => {
    trackedUrls.current.forEach(URL.revokeObjectURL);
    trackedUrls.current = [];
    setOriginalFile(null);
    setOriginalUrl('');
    setOriginalDimensions(null);
    setTargetWidth('');
    setTargetHeight('');
    setResizedBlob(null);
    setResizedUrl('');
    setResizedDimensions(null);
    setError('');
    setUnit('px');
    setOutputFormat('jpeg');
    setQuality(90);
    setMaintainAspectRatio(true);
  };

  const fmt = FORMAT_OPTIONS.find((f) => f.value === outputFormat) ?? FORMAT_OPTIONS[0];
  const { w: previewW, h: previewH } = originalDimensions ? resolvedPx() : { w: 0, h: 0 };

  return (
    <div className="space-y-5">
      {/* Drop zone */}
      {!originalFile && <ImageDropZone onFileSelect={handleFileSelect} />}

      {/* Error */}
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

      {originalFile && originalDimensions && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

          {/* ── Original info bar ── */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-gray-50 border-b border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M13.5 12h.008v.008H13.5V12zm0 0h.008v.008H13.5V12zm-4.5 3.75H18M3.375 4.5C2.339 4.5 1.5 5.34 1.5 6.375v11.25c0 1.035.84 1.875 1.875 1.875h17.25c1.035 0 1.875-.84 1.875-1.875V6.375C22.5 5.34 21.66 4.5 20.625 4.5H3.375z" />
              </svg>
              <span className="font-medium text-gray-700 truncate max-w-[180px]" title={originalFile.name}>
                {originalFile.name}
              </span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-500">
                Original: <span className="font-semibold text-gray-800">{originalDimensions.width} × {originalDimensions.height} px</span>
              </span>
              <span className="text-gray-400">{formatBytes(originalFile.size)}</span>
              <button onClick={reset} className="text-xs text-gray-400 hover:text-red-500 transition-colors">
                Change image
              </button>
            </div>
          </div>

          <div className="p-5 space-y-6">

            {/* ── Preset buttons ── */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Presets</label>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => applyPreset(p.w, p.h)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300
                      text-xs font-medium text-gray-600 hover:text-blue-700 rounded-lg transition-colors"
                  >
                    <span>{p.icon}</span>
                    <span>{p.label}</span>
                    <span className="text-gray-400 font-normal">{p.w}×{p.h}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* ── Dimension inputs ── */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Dimensions</label>
                {/* Unit toggle */}
                <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs font-medium">
                  {['px', 'percent'].map((u) => (
                    <button
                      key={u}
                      onClick={() => switchUnit(u)}
                      className={`px-3 py-1.5 transition-colors
                        ${unit === u
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-500 hover:bg-gray-50'}`}
                    >
                      {u === 'px' ? 'px' : '%'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Width */}
                <div className="flex-1 space-y-1">
                  <label className="text-xs text-gray-400">Width</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={targetWidth}
                      min={MIN_DIM}
                      max={unit === 'px' ? MAX_DIM : 1000}
                      onChange={(e) => onWidthChange(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 pr-10 text-sm
                        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 select-none">
                      {unit === 'px' ? 'px' : '%'}
                    </span>
                  </div>
                </div>

                {/* Chain connector */}
                <ChainConnector
                  locked={maintainAspectRatio}
                  onToggle={() => setMaintainAspectRatio((v) => !v)}
                />

                {/* Height */}
                <div className="flex-1 space-y-1">
                  <label className="text-xs text-gray-400">Height</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={targetHeight}
                      min={MIN_DIM}
                      max={unit === 'px' ? MAX_DIM : 1000}
                      onChange={(e) => onHeightChange(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 pr-10 text-sm
                        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 select-none">
                      {unit === 'px' ? 'px' : '%'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Resolved preview */}
              {unit === 'percent' && originalDimensions && (
                <p className="text-xs text-gray-400 text-center">
                  = <span className="font-medium text-gray-600">{previewW} × {previewH} px</span> at current percentage
                </p>
              )}

              {/* Aspect ratio indicator */}
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${maintainAspectRatio ? 'bg-blue-500' : 'bg-gray-300'}`} />
                <span className="text-xs text-gray-500">
                  {maintainAspectRatio ? 'Aspect ratio locked — dimensions scale proportionally' : 'Aspect ratio unlocked — width and height are independent'}
                </span>
              </div>
            </div>

            {/* ── Output format + quality ── */}
            <div className="flex flex-wrap gap-5">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Output Format</label>
                <div className="flex gap-1.5">
                  {FORMAT_OPTIONS.map((f) => (
                    <button
                      key={f.value}
                      onClick={() => setOutputFormat(f.value)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors
                        ${outputFormat === f.value
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {fmt.supportsQuality && (
                <div className="flex-1 min-w-[180px] space-y-2">
                  <div className="flex justify-between">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Quality</label>
                    <span className="text-xs font-medium text-gray-600">{quality}%</span>
                  </div>
                  <input
                    type="range" min={1} max={100} value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
              )}
            </div>

            {/* ── Resize button ── */}
            <button
              onClick={runResize}
              disabled={isProcessing || !targetWidth || !targetHeight}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-40
                text-white font-semibold text-sm rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Resizing…
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                  </svg>
                  Resize Image
                  {previewW > 0 && (
                    <span className="font-normal text-blue-200 text-xs">
                      to {previewW} × {previewH} px
                    </span>
                  )}
                </>
              )}
            </button>

            {/* ── Result ── */}
            {resizedBlob && resizedDimensions && !isProcessing && (
              <div className="space-y-4 pt-1 border-t border-gray-100">
                {/* Stats row */}
                <div className="grid grid-cols-3 gap-3 pt-1">
                  {[
                    { label: 'New dimensions', value: `${resizedDimensions.width} × ${resizedDimensions.height} px` },
                    { label: 'File size',       value: formatBytes(resizedBlob.size) },
                    { label: 'Format',          value: fmt.label },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex flex-col items-center bg-gray-50 rounded-xl px-3 py-3">
                      <span className="text-xs text-gray-400 uppercase tracking-wide mb-1">{label}</span>
                      <span className="text-sm font-bold text-gray-800">{value}</span>
                    </div>
                  ))}
                </div>

                {/* Preview */}
                <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center"
                  style={{ minHeight: '120px', maxHeight: '360px' }}>
                  <img
                    src={resizedUrl}
                    alt={`Resized ${resizedDimensions.width}×${resizedDimensions.height}`}
                    className="max-w-full max-h-[360px] object-contain"
                  />
                </div>

                {/* Download */}
                <button
                  onClick={download}
                  className="w-full py-3.5 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold text-sm rounded-xl
                    transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                  Download Resized Image
                  <span className="font-normal text-green-200 text-xs">
                    {resizedDimensions.width}×{resizedDimensions.height} · {formatBytes(resizedBlob.size)}
                  </span>
                </button>

                {/* Resize again */}
                <button
                  onClick={() => { setResizedBlob(null); setResizedUrl(''); setResizedDimensions(null); }}
                  className="w-full py-2.5 bg-white hover:bg-gray-50 text-gray-600 font-medium text-sm rounded-xl border border-gray-300 transition-colors"
                >
                  Adjust & Resize Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <PrivacyDisclaimer />
    </div>
  );
}
