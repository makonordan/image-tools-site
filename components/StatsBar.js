// 10 Mbps connection = 1,250,000 bytes/sec
const TEN_MBPS_BYTES_PER_SEC = 1_250_000;

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function formatProcessingTime(ms) {
  if (!ms || ms <= 0) return null;
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatLoadTimeSaved(savedBytes) {
  if (!savedBytes || savedBytes <= 0) return { value: '0ms', sub: 'no change' };
  const ms = (savedBytes / TEN_MBPS_BYTES_PER_SEC) * 1000;
  if (ms < 10) return { value: '<10ms', sub: 'at 10 Mbps' };
  if (ms < 1000) return { value: `${Math.round(ms)}ms`, sub: 'at 10 Mbps' };
  return { value: `${(ms / 1000).toFixed(1)}s`, sub: 'at 10 Mbps' };
}

function savingsTheme(pct) {
  if (pct >= 30) return {
    bg: 'bg-green-50 border-green-200',
    valueColor: 'text-green-700',
    subColor: 'text-green-600',
    badge: 'bg-green-100 text-green-700',
  };
  if (pct >= 10) return {
    bg: 'bg-yellow-50 border-yellow-200',
    valueColor: 'text-yellow-700',
    subColor: 'text-yellow-600',
    badge: 'bg-yellow-100 text-yellow-700',
  };
  return {
    bg: 'bg-gray-50 border-gray-200',
    valueColor: 'text-gray-600',
    subColor: 'text-gray-500',
    badge: 'bg-gray-100 text-gray-600',
  };
}

export default function StatsBar({
  originalSize,
  compressedSize,
  originalDimensions,
  compressedDimensions,
  processingTime,
  loading = false,
}) {
  if (!originalSize) return null;

  const savedBytes = Math.max(0, originalSize - compressedSize);
  const pct = compressedSize > 0 ? Math.round((savedBytes / originalSize) * 100) : 0;
  const theme = savingsTheme(pct);
  const loadTime = formatLoadTimeSaved(savedBytes);
  const procTime = formatProcessingTime(processingTime);

  const dimensionsChanged =
    originalDimensions &&
    compressedDimensions &&
    (originalDimensions.width !== compressedDimensions.width ||
      originalDimensions.height !== compressedDimensions.height);

  return (
    <div className="space-y-3">
      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* 1 — Original Size */}
        <StatCard
          label="Original Size"
          value={formatBytes(originalSize)}
          sub={
            originalDimensions
              ? `${originalDimensions.width} × ${originalDimensions.height}px`
              : null
          }
          bg="bg-gray-50 border-gray-200"
          valueColor="text-gray-700"
          subColor="text-gray-400"
        />

        {/* 2 — Compressed Size */}
        <StatCard
          label="Compressed Size"
          value={loading ? '—' : formatBytes(compressedSize)}
          sub={
            !loading && compressedDimensions
              ? dimensionsChanged
                ? `${compressedDimensions.width} × ${compressedDimensions.height}px`
                : 'same dimensions'
              : null
          }
          bg="bg-gray-50 border-gray-200"
          valueColor={!loading && compressedSize < originalSize ? 'text-green-600' : 'text-gray-700'}
          subColor="text-gray-400"
          loading={loading}
        />

        {/* 3 — Space Saved (color-coded) */}
        <StatCard
          label="Space Saved"
          value={loading ? '—' : `${pct}%`}
          sub={loading ? null : `${formatBytes(savedBytes)} saved`}
          bg={theme.bg}
          valueColor={theme.valueColor}
          subColor={theme.subColor}
          loading={loading}
          large
        />

        {/* 4 — Load Time Saved */}
        <StatCard
          label="Load Time Saved"
          value={loading ? '—' : loadTime.value}
          sub={loading ? null : loadTime.sub}
          bg="bg-blue-50 border-blue-200"
          valueColor="text-blue-600"
          subColor="text-blue-400"
          loading={loading}
        />
      </div>

      {/* Privacy + processing time footnote */}
      <div className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl">
        {/* Shield icon */}
        <svg
          className="w-4 h-4 text-gray-400 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
          />
        </svg>
        <p className="text-xs text-gray-500 text-center leading-relaxed">
          {procTime ? (
            <>
              Compressed in{' '}
              <span className="font-semibold text-gray-700">{procTime}</span>{' '}
              using your browser
            </>
          ) : (
            'Compressed using your browser'
          )}
          {' '}—{' '}
          <span className="font-semibold text-gray-700">
            your image never left your device.
          </span>
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, bg, valueColor, subColor, loading = false, large = false }) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-xl border px-3 py-3.5 ${bg}`}>
      <span className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1.5 text-center">
        {label}
      </span>
      <span
        className={`font-bold leading-tight text-center ${valueColor} ${large ? 'text-2xl' : 'text-lg'} ${loading ? 'animate-pulse' : ''}`}
      >
        {value}
      </span>
      {sub && (
        <span className={`text-xs mt-1 text-center ${subColor}`}>{sub}</span>
      )}
    </div>
  );
}
