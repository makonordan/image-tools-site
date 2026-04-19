'use client';

import { useCallback, useRef, useState } from 'react';

const DEFAULT_ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const DEFAULT_MAX_SIZE_MB = 50;

const MIME_LABELS = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
  'image/gif': 'GIF',
  'image/bmp': 'BMP',
  'image/tiff': 'TIFF',
  'image/avif': 'AVIF',
};

const USE_CASES = [
  {
    label: 'Compress for web',
    sub: 'Faster page loads',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
      </svg>
    ),
  },
  {
    label: 'Reduce email attachment',
    sub: 'Stay under size limits',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
    ),
  },
  {
    label: 'Optimize for social media',
    sub: 'Perfect upload sizes',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
      </svg>
    ),
  },
  {
    label: 'Save storage space',
    sub: 'Free up device memory',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 6.75v4.5m-16.5-4.5v4.5m16.5-8.25v3.75m-16.5-3.75v3.75" />
      </svg>
    ),
  },
];

function formatAcceptedTypes(types) {
  return types
    .map((t) => MIME_LABELS[t] ?? t.split('/')[1].toUpperCase())
    .join(', ');
}

export default function ImageDropZone({
  onFileSelect,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
  maxSizeMB = DEFAULT_MAX_SIZE_MB,
}) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const inputRef = useRef(null);
  const dragCounter = useRef(0);
  const errorTimer = useRef(null);

  const showError = (msg) => {
    setError(msg);
    clearTimeout(errorTimer.current);
    errorTimer.current = setTimeout(() => setError(''), 3000);
  };

  const validateAndSelect = useCallback(
    (file) => {
      if (!acceptedTypes.includes(file.type)) {
        showError('Please upload an image file (JPG, PNG, WebP, or GIF).');
        return;
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        showError(`File exceeds the ${maxSizeMB} MB size limit.`);
        return;
      }
      setError('');
      onFileSelect(file);
    },
    [acceptedTypes, maxSizeMB, onFileSelect]
  );

  const onDragEnter = (e) => {
    e.preventDefault();
    dragCounter.current += 1;
    if (dragCounter.current === 1) setDragging(true);
  };

  const onDragOver = (e) => {
    e.preventDefault();
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    dragCounter.current -= 1;
    if (dragCounter.current === 0) setDragging(false);
  };

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      dragCounter.current = 0;
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) validateAndSelect(file);
    },
    [validateAndSelect]
  );

  const onInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) validateAndSelect(file);
    e.target.value = '';
  };

  const formatsLabel = `Supports ${formatAcceptedTypes(acceptedTypes)} up to ${maxSizeMB} MB`;

  return (
    <div className="space-y-5">
      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Image upload area. Click or drag and drop an image."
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
            ? 'border-2 border-solid border-blue-500 bg-blue-50 shadow-inner'
            : 'border-2 border-dashed border-gray-300 bg-white hover:border-blue-400 hover:bg-gray-50'
          }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={acceptedTypes.join(',')}
          className="sr-only"
          onChange={onInputChange}
          tabIndex={-1}
        />

        {/* Upload icon */}
        <div className={`mb-4 rounded-2xl p-4 transition-colors ${dragging ? 'bg-blue-100' : 'bg-gray-100'}`}>
          {dragging ? (
            <svg className="w-10 h-10 text-blue-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M9 8.25H7.5a2.25 2.25 0 00-2.25 2.25v9a2.25 2.25 0 002.25 2.25h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25H15m0-3l-3-3m0 0l-3 3m3-3V15" />
            </svg>
          ) : (
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M13.5 12h.008v.008H13.5V12zm0 0h.008v.008H13.5V12zm-4.5 3.75H18M3.375 4.5C2.339 4.5 1.5 5.34 1.5 6.375v11.25c0 1.035.84 1.875 1.875 1.875h17.25c1.035 0 1.875-.84 1.875-1.875V6.375C22.5 5.34 21.66 4.5 20.625 4.5H3.375z" />
            </svg>
          )}
        </div>

        {/* Text */}
        <p className="text-base font-semibold text-gray-700 mb-1">
          {dragging ? 'Release to upload' : 'Drop your image here'}
        </p>
        <p className="text-sm text-gray-400 mb-3">
          {dragging ? '' : (
            <>or <span className="text-blue-600 font-medium hover:underline">click to browse</span></>
          )}
        </p>

        <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
          {formatsLabel}
        </span>

        {/* Drag overlay pulse ring */}
        {dragging && (
          <span className="absolute inset-0 rounded-2xl ring-4 ring-blue-300 ring-opacity-40 animate-pulse pointer-events-none" />
        )}
      </div>

      {/* Error message */}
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

      {/* Use-case grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {USE_CASES.map(({ label, sub, icon }) => (
          <button
            key={label}
            onClick={() => inputRef.current?.click()}
            className="flex flex-col items-center text-center gap-2 px-3 py-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-colors group cursor-pointer"
          >
            <span className="text-gray-400 group-hover:text-blue-500 transition-colors">
              {icon}
            </span>
            <span className="text-xs font-semibold text-gray-700 leading-tight">{label}</span>
            <span className="text-xs text-gray-400">{sub}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
