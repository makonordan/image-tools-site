'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import imageCompression from 'browser-image-compression';
import ImageDropZone from './ImageDropZone';
import StatsBar from './StatsBar';
import BeforeAfterSlider from './BeforeAfterSlider';
import PrivacyDisclaimer from './PrivacyDisclaimer';

// quality 100 → 10 MB cap, quality 1 → 0.05 MB cap
function qualityToMaxSizeMB(q) {
  return Math.max(0.05, (q / 100) * 10);
}

function qualityLabel(q) {
  if (q >= 86) return 'Lossless';
  if (q >= 61) return 'High Quality';
  if (q >= 31) return 'Balanced';
  return 'Maximum Compression';
}

function qualityBadgeColor(q) {
  if (q >= 86) return 'bg-blue-100 text-blue-700';
  if (q >= 61) return 'bg-green-100 text-green-700';
  if (q >= 31) return 'bg-yellow-100 text-yellow-700';
  return 'bg-orange-100 text-orange-700';
}

function getOutputExtension(format) {
  if (format === 'webp') return 'webp';
  if (format === 'png') return 'png';
  return 'jpg';
}

function buildOutputName(originalName, format) {
  const base = originalName.replace(/\.[^.]+$/, '');
  return `${base}-compressed.${getOutputExtension(format)}`;
}

const FORMAT_OPTIONS = [
  { value: 'jpeg', label: 'JPEG' },
  { value: 'png', label: 'PNG' },
  { value: 'webp', label: 'WebP' },
];

export default function ImageCompressor() {
  const [originalFile, setOriginalFile] = useState(null);
  const [compressedBlob, setCompressedBlob] = useState(null);
  const [previewUrls, setPreviewUrls] = useState({ original: null, compressed: null });
  const [quality, setQuality] = useState(80);
  const [outputFormat, setOutputFormat] = useState('jpeg');
  const [maxWidth, setMaxWidth] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [processingTime, setProcessingTime] = useState(null);
  const [originalDimensions, setOriginalDimensions] = useState(null);
  const [compressedDimensions, setCompressedDimensions] = useState(null);

  const debounceTimer = useRef(null);
  const activeObjectUrls = useRef([]);

  // Track object URLs so we can revoke them on cleanup
  const createTrackedUrl = (blob) => {
    const url = URL.createObjectURL(blob);
    activeObjectUrls.current.push(url);
    return url;
  };

  useEffect(() => {
    const urls = activeObjectUrls.current;
    return () => urls.forEach(URL.revokeObjectURL);
  }, []);

  const getImageDimensions = (url) =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => resolve(null);
      img.src = url;
    });

  const compress = useCallback(
    async (file, q, format, mw) => {
      setIsProcessing(true);
      setCompressedDimensions(null);
      setProcessingTime(null);
      setError('');
      const startedAt = Date.now();
      try {
        const options = {
          maxSizeMB: qualityToMaxSizeMB(q),
          maxWidthOrHeight: mw ? Number(mw) : 4096,
          useWebWorker: true,
          fileType: `image/${format}`,
          initialQuality: q / 100,
        };
        const result = await imageCompression(file, options);
        const elapsed = Date.now() - startedAt;
        const compressedUrl = createTrackedUrl(result);
        const dims = await getImageDimensions(compressedUrl);
        setCompressedBlob(result);
        setCompressedDimensions(dims);
        setProcessingTime(elapsed);
        setPreviewUrls((prev) => ({ ...prev, compressed: compressedUrl }));
      } catch {
        setError('Compression failed — try a different image or adjust the settings.');
      } finally {
        setIsProcessing(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Debounced re-compress when slider/format/maxWidth changes (not on initial upload)
  const scheduleRecompress = useCallback(
    (q, format, mw) => {
      if (!originalFile) return;
      clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => compress(originalFile, q, format, mw), 400);
    },
    [originalFile, compress]
  );

  const handleFileSelect = useCallback(
    async (file) => {
      clearTimeout(debounceTimer.current);
      setError('');
      setCompressedBlob(null);
      setOriginalDimensions(null);
      setCompressedDimensions(null);
      setProcessingTime(null);
      setOriginalFile(file);
      const originalUrl = createTrackedUrl(file);
      setPreviewUrls({ original: originalUrl, compressed: null });
      // Read original dimensions then compress immediately
      getImageDimensions(originalUrl).then(setOriginalDimensions);
      await compress(file, quality, outputFormat, maxWidth);
    },
    // quality/outputFormat/maxWidth intentionally included so first compress uses current values
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [quality, outputFormat, maxWidth, compress]
  );

  const onQualityChange = (val) => {
    setQuality(val);
    scheduleRecompress(val, outputFormat, maxWidth);
  };

  const onFormatChange = (val) => {
    setOutputFormat(val);
    scheduleRecompress(quality, val, maxWidth);
  };

  const onMaxWidthChange = (val) => {
    setMaxWidth(val);
    scheduleRecompress(quality, outputFormat, val);
  };

  const download = () => {
    if (!compressedBlob || !originalFile) return;
    const a = document.createElement('a');
    a.href = previewUrls.compressed;
    a.download = buildOutputName(originalFile.name, outputFormat);
    a.click();
  };

  const reset = () => {
    clearTimeout(debounceTimer.current);
    setOriginalFile(null);
    setCompressedBlob(null);
    setPreviewUrls({ original: null, compressed: null });
    setError('');
    setQuality(80);
    setOutputFormat('jpeg');
    setMaxWidth('');
    setProcessingTime(null);
    setOriginalDimensions(null);
    setCompressedDimensions(null);
  };

  const compressedSizeBytes = compressedBlob?.size ?? 0;
  const originalSizeBytes = originalFile?.size ?? 0;

  const downloadLabel = compressedBlob
    ? `Download Compressed Image (${(compressedSizeBytes / 1024).toFixed(0)} KB)`
    : 'Download Compressed Image';

  return (
    <div className="space-y-6">
      {!originalFile && <ImageDropZone onFileSelect={handleFileSelect} />}

      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
          <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-4.75a.75.75 0 001.5 0v-4.5a.75.75 0 00-1.5 0v4.5zm.75-7a.75.75 0 100 1.5.75.75 0 000-1.5z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      {originalFile && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Controls row */}
          <div className="p-6 border-b border-gray-100 space-y-5">
            {/* Quality slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-gray-700">
                  Quality
                </label>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${qualityBadgeColor(quality)}`}>
                  {quality}% — {qualityLabel(quality)}
                </span>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min={1}
                  max={100}
                  value={quality}
                  onChange={(e) => onQualityChange(Number(e.target.value))}
                  className="w-full h-2 accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1 select-none">
                  <span>Max Compression</span>
                  <span>Balanced</span>
                  <span>High Quality</span>
                  <span>Lossless</span>
                </div>
              </div>
            </div>

            {/* Format + Max width row */}
            <div className="flex flex-wrap gap-4">
              {/* Output format */}
              <div className="flex flex-col gap-1.5 min-w-[140px]">
                <label className="text-sm font-semibold text-gray-700">Output Format</label>
                <div className="flex gap-2">
                  {FORMAT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => onFormatChange(opt.value)}
                      className={`flex-1 py-1.5 px-3 text-xs font-medium rounded-lg border transition-colors
                        ${outputFormat === opt.value
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Max width */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-700">
                  Max Width <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="e.g. 1920"
                    value={maxWidth}
                    onChange={(e) => onMaxWidthChange(e.target.value)}
                    className="w-32 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-400">px</span>
                </div>
              </div>
            </div>
          </div>

          {/* Processing indicator */}
          {isProcessing && (
            <div className="px-6 py-4 bg-blue-50 border-b border-blue-100">
              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 text-blue-600 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
                <span className="text-sm text-blue-700 font-medium">Compressing image…</span>
              </div>
            </div>
          )}

          <div className="p-6 space-y-6">
            {/* Stats */}
            {(compressedBlob || isProcessing) && (
              <StatsBar
                originalSize={originalSizeBytes}
                compressedSize={compressedSizeBytes}
                originalDimensions={originalDimensions}
                compressedDimensions={compressedDimensions}
                processingTime={processingTime}
                loading={isProcessing}
              />
            )}

            {/* Before/after slider */}
            {previewUrls.original && previewUrls.compressed && !isProcessing && (
              <BeforeAfterSlider
                beforeUrl={previewUrls.original}
                afterUrl={previewUrls.compressed}
              />
            )}

            {/* Original-only preview while processing */}
            {previewUrls.original && isProcessing && (
              <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50 max-h-80 flex items-center justify-center">
                <img
                  src={previewUrls.original}
                  alt="Original preview"
                  className="max-h-80 object-contain opacity-40"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm text-gray-500">Compressing…</span>
                </div>
              </div>
            )}

            {/* Download button */}
            {compressedBlob && !isProcessing && (
              <button
                onClick={download}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-base rounded-xl transition-colors shadow-sm"
              >
                {downloadLabel}
              </button>
            )}

            {/* Compress another */}
            {compressedBlob && !isProcessing && (
              <button
                onClick={reset}
                className="w-full py-2.5 bg-white hover:bg-gray-50 text-gray-600 font-medium text-sm rounded-xl border border-gray-300 transition-colors"
              >
                Compress Another Image
              </button>
            )}
          </div>
        </div>
      )}

      {/* Privacy disclaimer */}
      <PrivacyDisclaimer />
    </div>
  );
}
