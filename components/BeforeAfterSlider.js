'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export default function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  beforeLabel = 'Original',
  afterLabel = 'Compressed',
}) {
  const [position, setPosition] = useState(50);
  const [aspectRatio, setAspectRatio] = useState('16 / 9');
  const [containerWidth, setContainerWidth] = useState(0);

  const containerRef = useRef(null);
  const isDragging = useRef(false);
  const hasDragged = useRef(false); // suppresses click event after a drag

  // Track container width so the clipped before-image renders at full container
  // width (not the clip wrapper's smaller width), keeping both images aligned.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Derive aspect ratio from the after image's natural dimensions once loaded.
  const onImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth && naturalHeight) {
      setAspectRatio(`${naturalWidth} / ${naturalHeight}`);
    }
  };

  const clampedPosition = useCallback(
    (clientX) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return position;
      return Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    },
    [position]
  );

  // --- Mouse events (global listeners during drag for reliability) ---
  const onHandleMouseDown = (e) => {
    e.preventDefault();
    isDragging.current = true;
    hasDragged.current = false;
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!isDragging.current) return;
      hasDragged.current = true;
      setPosition(clampedPosition(e.clientX));
    };
    const onUp = () => { isDragging.current = false; };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [clampedPosition]);

  // --- Touch events ---
  const onTouchStart = (e) => {
    isDragging.current = true;
  };

  const onTouchMove = (e) => {
    if (!isDragging.current) return;
    e.preventDefault();
    setPosition(clampedPosition(e.touches[0].clientX));
  };

  const onTouchEnd = () => { isDragging.current = false; };

  // Click anywhere on the container also moves the divider (no drag needed).
  // hasDragged guard prevents the mouseup→click sequence from double-firing.
  const onContainerClick = (e) => {
    if (hasDragged.current) {
      hasDragged.current = false;
      return;
    }
    setPosition(clampedPosition(e.clientX));
  };

  const showBefore = beforeUrl && afterUrl;

  return (
    <div className="w-full rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-gray-100">
      {/* Aspect-ratio shell — preserves image proportions at any container width */}
      <div
        ref={containerRef}
        className="relative w-full select-none"
        style={{ aspectRatio, cursor: isDragging.current ? 'col-resize' : 'default' }}
        onClick={onContainerClick}
      >
        {/* ── After image (base layer, always full width) ── */}
        {afterUrl ? (
          <img
            src={afterUrl}
            alt={afterLabel}
            onLoad={onImageLoad}
            draggable={false}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <svg className="w-6 h-6 text-gray-300 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
          </div>
        )}

        {/* ── Before image (clipped to left of divider) ── */}
        {showBefore && (
          <div
            className="absolute top-0 left-0 h-full overflow-hidden pointer-events-none"
            style={{ width: `${position}%` }}
          >
            {/*
              The image must be rendered at the container's full pixel width
              (not the clip div's width) so both images are perfectly aligned.
              overflow:hidden on the wrapper does the clipping.
            */}
            <img
              src={beforeUrl}
              alt={beforeLabel}
              draggable={false}
              className="absolute top-0 left-0 h-full object-contain"
              style={{ width: containerWidth || '100%', maxWidth: 'none' }}
            />
          </div>
        )}

        {/* ── Divider line ── */}
        {showBefore && (
          <div
            className="absolute top-0 bottom-0 w-px bg-white/90 shadow-[0_0_6px_rgba(0,0,0,0.35)]"
            style={{ left: `${position}%` }}
          >
            {/* Handle */}
            <div
              role="slider"
              aria-label="Comparison slider"
              aria-valuenow={Math.round(position)}
              aria-valuemin={0}
              aria-valuemax={100}
              tabIndex={0}
              onMouseDown={onHandleMouseDown}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') setPosition((p) => Math.max(0, p - 2));
                if (e.key === 'ArrowRight') setPosition((p) => Math.min(100, p + 2));
              }}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2
                w-10 h-10 rounded-full bg-white shadow-lg
                flex items-center justify-center gap-0.5
                cursor-col-resize outline-none
                focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1
                hover:scale-110 active:scale-95 transition-transform"
            >
              {/* Left arrow */}
              <svg className="w-3.5 h-3.5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd"
                  d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                  clipRule="evenodd" />
              </svg>
              {/* Right arrow */}
              <svg className="w-3.5 h-3.5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd" />
              </svg>
            </div>
          </div>
        )}

        {/* ── Corner labels ── */}
        {showBefore && (
          <>
            <span className="absolute bottom-3 left-3 text-xs font-semibold text-white
              bg-black/55 backdrop-blur-sm px-2.5 py-1 rounded-full pointer-events-none
              shadow-sm tracking-wide">
              {beforeLabel}
            </span>
            <span className="absolute bottom-3 right-3 text-xs font-semibold text-white
              bg-black/55 backdrop-blur-sm px-2.5 py-1 rounded-full pointer-events-none
              shadow-sm tracking-wide">
              {afterLabel}
            </span>
          </>
        )}

        {/* Hint on first render */}
        {showBefore && (
          <span className="absolute top-3 left-1/2 -translate-x-1/2 text-xs text-white/80
            bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full pointer-events-none
            opacity-100 transition-opacity">
            Drag to compare
          </span>
        )}
      </div>
    </div>
  );
}
