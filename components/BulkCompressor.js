'use client';

import { useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import PrivacyDisclaimer from './PrivacyDisclaimer';

const MAX_FILES = 20;

const FORMAT_OPTIONS = [
  { value: 'jpeg', label: 'JPEG', ext: 'jpg' },
  { value: 'png', label: 'PNG', ext: 'png' },
  { value: 'webp', label: 'WebP', ext: 'webp' },
];

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '—';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function savingsPct(original, compressed) {
  if (!original || !compressed || compressed >= original) return 0;
  return Math.round(((original - compressed) / original) * 100);
}

function qualityToMaxSizeMB(q) {
  return Math.max(0.05, (q / 100) * 10);
}

function uniqueId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  if (status === 'waiting') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500">
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
        Waiting
      </span>
    );
  }
  if (status === 'compressing') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600">
        <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
        Compressing…
      </span>
    );
  }
  if (status === 'done') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
        Done
      </span>
    );
  }
  if (status === 'error') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-500">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
        Error
      </span>
    );
  }
  return null;
}

function SavingsCell({ pct }) {
  if (!pct) return <span className="text-gray-400 text-xs">—</span>;
  const color =
    pct >= 30 ? 'text-green-600 bg-green-50'
    : pct >= 10 ? 'text-yellow-600 bg-yellow-50'
    : 'text-gray-500 bg-gray-100';
  return (
    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${color}`}>
      -{pct}%
    </span>
  );
}

// ─── Drop zone ────────────────────────────────────────────────────────────────

function DropZone({ onFiles, compact = false, disabled = false }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const dragCounter = useRef(0);

  const onDragEnter = (e) => {
    e.preventDefault();
    dragCounter.current += 1;
    if (dragCounter.current === 1) setDragging(true);
  };
  const onDragOver = (e) => e.preventDefault();
  const onDragLeave = (e) => {
    e.preventDefault();
    dragCounter.current -= 1;
    if (dragCounter.current === 0) setDragging(false);
  };
  const onDrop = (e) => {
    e.preventDefault();
    dragCounter.current = 0;
    setDragging(false);
    if (!disabled) onFiles(Array.from(e.dataTransfer.files));
  };
  const onInputChange = (e) => {
    if (!disabled) onFiles(Array.from(e.target.files));
    e.target.value = '';
  };

  if (compact) {
    return (
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => !disabled && e.key === 'Enter' && inputRef.current?.click()}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`flex items-center justify-center gap-2 w-full rounded-xl px-4 py-3 border-2 border-dashed
          text-sm font-medium transition-colors select-none outline-none
          focus-visible:ring-2 focus-visible:ring-blue-500
          ${disabled
            ? 'border-gray-200 text-gray-300 cursor-not-allowed bg-gray-50'
            : dragging
              ? 'border-blue-500 bg-blue-50 text-blue-600'
              : 'border-gray-300 text-gray-500 hover:border-blue-400 hover:bg-gray-50 cursor-pointer'
          }`}
      >
        <input ref={inputRef} type="file" accept="image/*" multiple className="sr-only" onChange={onInputChange} tabIndex={-1} />
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        {disabled ? `Maximum ${MAX_FILES} files reached` : dragging ? 'Release to add' : 'Add more images'}
      </div>
    );
  }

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
      className={`relative flex flex-col items-center justify-center w-full rounded-2xl px-8 py-14 cursor-pointer
        transition-all duration-150 select-none outline-none
        focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
        ${dragging
          ? 'border-2 border-solid border-blue-500 bg-blue-50'
          : 'border-2 border-dashed border-gray-300 bg-white hover:border-blue-400 hover:bg-gray-50'
        }`}
    >
      <input ref={inputRef} type="file" accept="image/*" multiple className="sr-only" onChange={onInputChange} tabIndex={-1} />

      <div className={`mb-4 rounded-2xl p-4 transition-colors ${dragging ? 'bg-blue-100' : 'bg-gray-100'}`}>
        <svg className={`w-10 h-10 ${dragging ? 'text-blue-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
        </svg>
      </div>
      <p className="text-base font-semibold text-gray-700 mb-1">
        {dragging ? 'Release to add images' : 'Drop multiple images here'}
      </p>
      {!dragging && (
        <p className="text-sm text-gray-400 mb-3">
          or <span className="text-blue-600 font-medium">click to browse</span>
        </p>
      )}
      <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
        JPG, PNG, WebP · Up to {MAX_FILES} files
      </span>

      {dragging && (
        <span className="absolute inset-0 rounded-2xl ring-4 ring-blue-300 ring-opacity-40 animate-pulse pointer-events-none" />
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function BulkCompressor() {
  const [files, setFiles] = useState([]);
  const [globalQuality, setGlobalQuality] = useState(80);
  const [outputFormat, setOutputFormat] = useState('jpeg');
  const [isProcessingAll, setIsProcessingAll] = useState(false);
  const [limitError, setLimitError] = useState('');
  const [isZipping, setIsZipping] = useState(false);

  const shouldCancel = useRef(false);

  // ── Derived values ──
  const completedCount = files.filter((f) => f.status === 'done').length;
  const errorCount = files.filter((f) => f.status === 'error').length;
  const pendingCount = files.filter((f) => f.status === 'waiting').length;
  const anyDone = completedCount > 0;
  const allSettled = files.length > 0 && files.every((f) => f.status === 'done' || f.status === 'error');
  const formatObj = FORMAT_OPTIONS.find((f) => f.value === outputFormat) ?? FORMAT_OPTIONS[0];

  // ── File ingestion ──
  const addFiles = (incoming) => {
    const images = incoming.filter((f) => f.type.startsWith('image/'));
    setLimitError('');

    setFiles((prev) => {
      const remaining = MAX_FILES - prev.length;
      if (remaining <= 0) {
        setLimitError(`Maximum ${MAX_FILES} files reached. Remove some files to add more.`);
        return prev;
      }
      const toAdd = images.slice(0, remaining);
      if (images.length > remaining) {
        setLimitError(`Only ${remaining} slot${remaining === 1 ? '' : 's'} left — added ${toAdd.length} of ${images.length} files.`);
      }
      return [
        ...prev,
        ...toAdd.map((f) => ({
          id: uniqueId(),
          file: f,
          status: 'waiting',
          originalSize: f.size,
          compressedBlob: null,
          compressedSize: null,
          error: null,
        })),
      ];
    });
  };

  const removeFile = (id) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setLimitError('');
  };

  const clearAll = () => {
    shouldCancel.current = true;
    setFiles([]);
    setLimitError('');
  };

  // ── Compression ──
  const updateFile = (id, patch) =>
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  const compressAll = async () => {
    const toProcess = files.filter((f) => f.status === 'waiting' || f.status === 'error');
    if (!toProcess.length || isProcessingAll) return;

    shouldCancel.current = false;
    setIsProcessingAll(true);

    for (const item of toProcess) {
      if (shouldCancel.current) break;

      updateFile(item.id, { status: 'compressing', error: null });

      try {
        const result = await imageCompression(item.file, {
          maxSizeMB: qualityToMaxSizeMB(globalQuality),
          maxWidthOrHeight: 4096,
          useWebWorker: true,
          fileType: `image/${outputFormat}`,
          initialQuality: globalQuality / 100,
        });
        updateFile(item.id, {
          status: 'done',
          compressedBlob: result,
          compressedSize: result.size,
        });
      } catch (err) {
        updateFile(item.id, {
          status: 'error',
          error: err?.message ?? 'Compression failed',
        });
      }
    }

    setIsProcessingAll(false);
  };

  const cancelCompression = () => {
    shouldCancel.current = true;
  };

  // ── Downloads ──
  const downloadOne = (item) => {
    if (!item.compressedBlob) return;
    const url = URL.createObjectURL(item.compressedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.file.name.replace(/\.[^.]+$/, '') + `-compressed.${formatObj.ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadZip = async () => {
    const done = files.filter((f) => f.status === 'done' && f.compressedBlob);
    if (!done.length) return;
    setIsZipping(true);
    try {
      const zip = new JSZip();
      done.forEach(({ file, compressedBlob }) => {
        const name = file.name.replace(/\.[^.]+$/, '') + `-compressed.${formatObj.ext}`;
        zip.file(name, compressedBlob);
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      saveAs(blob, `compressed-images-${Date.now()}.zip`);
    } finally {
      setIsZipping(false);
    }
  };

  // ── Summary totals ──
  const totalOriginal = files.reduce((s, f) => s + f.originalSize, 0);
  const totalCompressed = files
    .filter((f) => f.status === 'done')
    .reduce((s, f) => s + (f.compressedSize ?? 0), 0);
  const totalSavedBytes = totalOriginal - files.reduce((s, f) => s + (f.compressedSize ?? f.originalSize), 0);

  return (
    <div className="space-y-5">
      {/* Drop zone — compact once files are present */}
      {files.length === 0 ? (
        <DropZone onFiles={addFiles} />
      ) : (
        <DropZone onFiles={addFiles} compact disabled={files.length >= MAX_FILES} />
      )}

      {/* Limit / warning banner */}
      {limitError && (
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 text-sm rounded-xl px-4 py-3">
          <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd"
              d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd" />
          </svg>
          {limitError}
        </div>
      )}

      {/* Main panel */}
      {files.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

          {/* ── Controls ── */}
          <div className="p-5 border-b border-gray-100 space-y-4">
            <div className="flex flex-wrap gap-5 items-end">
              {/* Quality slider */}
              <div className="flex-1 min-w-[180px] space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-sm font-semibold text-gray-700">Quality</label>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full
                    ${globalQuality >= 80 ? 'bg-green-100 text-green-700'
                      : globalQuality >= 50 ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-orange-100 text-orange-700'}`}>
                    {globalQuality}%
                  </span>
                </div>
                <input
                  type="range" min={1} max={100} value={globalQuality}
                  onChange={(e) => setGlobalQuality(Number(e.target.value))}
                  disabled={isProcessingAll}
                  className="w-full accent-blue-600 disabled:opacity-50"
                />
              </div>

              {/* Format selector */}
              <div className="space-y-1.5 shrink-0">
                <label className="text-sm font-semibold text-gray-700 block">Format</label>
                <div className="flex gap-1.5">
                  {FORMAT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setOutputFormat(opt.value)}
                      disabled={isProcessingAll}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors disabled:opacity-50
                        ${outputFormat === opt.value
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 shrink-0">
                {!isProcessingAll ? (
                  <button
                    onClick={compressAll}
                    disabled={pendingCount === 0 && errorCount === 0}
                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl
                      hover:bg-blue-700 active:bg-blue-800 disabled:opacity-40 transition-colors shadow-sm"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                    </svg>
                    {errorCount > 0 && pendingCount === 0 ? 'Retry Errors' : 'Compress All'}
                  </button>
                ) : (
                  <button
                    onClick={cancelCompression}
                    className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-600 border border-red-200 text-sm font-semibold rounded-xl
                      hover:bg-red-100 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 7.5A2.25 2.25 0 017.5 5.25h9a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25h-9a2.25 2.25 0 01-2.25-2.25v-9z" />
                    </svg>
                    Cancel
                  </button>
                )}

                <button
                  onClick={downloadZip}
                  disabled={!anyDone || isZipping}
                  className="flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-xl
                    hover:bg-green-700 active:bg-green-800 disabled:opacity-40 transition-colors shadow-sm"
                >
                  {isZipping ? (
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                  )}
                  {isZipping ? 'Zipping…' : `Download ZIP${anyDone ? ` (${completedCount})` : ''}`}
                </button>

                <button
                  onClick={clearAll}
                  className="px-3 py-2 text-gray-400 hover:text-red-500 text-sm rounded-xl hover:bg-red-50 transition-colors"
                  title="Clear all files"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Progress bar */}
            {(isProcessingAll || (files.length > 0 && completedCount + errorCount > 0)) && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>
                    {isProcessingAll
                      ? `Compressing… ${completedCount + errorCount} / ${files.length}`
                      : allSettled
                        ? `Finished — ${completedCount} compressed${errorCount > 0 ? `, ${errorCount} failed` : ''}`
                        : `${completedCount} / ${files.length} files compressed`}
                  </span>
                  <span>{Math.round(((completedCount + errorCount) / files.length) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.round(((completedCount + errorCount) / files.length) * 100)}%`,
                      background: errorCount > 0 && completedCount === 0
                        ? '#ef4444'
                        : 'linear-gradient(90deg, #2563eb, #16a34a)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* ── File table ── */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3 w-full">
                    Filename
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                    Original
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                    Compressed
                  </th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                    Savings
                  </th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                    Status
                  </th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {files.map((item) => {
                  const pct = savingsPct(item.originalSize, item.compressedSize);
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${item.status === 'compressing' ? 'bg-blue-50/40' : 'hover:bg-gray-50/60'}`}
                    >
                      {/* Filename */}
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <svg className="w-4 h-4 text-gray-300 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round"
                              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M13.5 12h.008v.008H13.5V12zm0 0h.008v.008H13.5V12zm-4.5 3.75H18M3.375 4.5C2.339 4.5 1.5 5.34 1.5 6.375v11.25c0 1.035.84 1.875 1.875 1.875h17.25c1.035 0 1.875-.84 1.875-1.875V6.375C22.5 5.34 21.66 4.5 20.625 4.5H3.375z" />
                          </svg>
                          <span className="truncate max-w-[200px] text-gray-700 font-medium" title={item.file.name}>
                            {item.file.name}
                          </span>
                          {item.error && (
                            <span className="text-xs text-red-400 truncate max-w-[120px]" title={item.error}>
                              · {item.error}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Original size */}
                      <td className="px-4 py-3 text-right text-gray-500 whitespace-nowrap tabular-nums">
                        {formatBytes(item.originalSize)}
                      </td>

                      {/* Compressed size */}
                      <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                        <span className={item.compressedSize ? 'text-green-600 font-medium' : 'text-gray-300'}>
                          {item.compressedSize ? formatBytes(item.compressedSize) : '—'}
                        </span>
                      </td>

                      {/* Savings */}
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <SavingsCell pct={pct} />
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <StatusBadge status={item.status} />
                      </td>

                      {/* Action */}
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        {item.status === 'done' ? (
                          <button
                            onClick={() => downloadOne(item)}
                            className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                          >
                            Download
                          </button>
                        ) : (
                          <button
                            onClick={() => removeFile(item.id)}
                            disabled={item.status === 'compressing'}
                            className="text-gray-300 hover:text-red-400 disabled:cursor-not-allowed transition-colors"
                            title="Remove"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ── Summary footer ── */}
          {anyDone && (
            <div className="px-5 py-3 bg-green-50 border-t border-green-100 flex flex-wrap gap-x-6 gap-y-1 items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm text-green-700">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>
                  <span className="font-semibold">{completedCount} image{completedCount !== 1 ? 's' : ''}</span> compressed
                </span>
              </div>
              <div className="text-sm text-green-700">
                Total saved:{' '}
                <span className="font-semibold">
                  {formatBytes(Math.max(0, totalSavedBytes))}
                </span>
                {totalOriginal > 0 && totalSavedBytes > 0 && (
                  <span className="ml-1">
                    ({Math.round((totalSavedBytes / totalOriginal) * 100)}%)
                  </span>
                )}
              </div>
              {errorCount > 0 && (
                <div className="text-sm text-amber-600">
                  {errorCount} file{errorCount !== 1 ? 's' : ''} failed
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <PrivacyDisclaimer />
    </div>
  );
}
