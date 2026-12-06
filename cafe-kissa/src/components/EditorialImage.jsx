import { useState } from 'react';

export function EditorialImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  tone = 'matcha',
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    const bg =
      tone === 'dark'
        ? 'from-[#1D1B18] via-[#2A2620] to-[#4D6B53]/50'
        : 'from-[#EAE4D7] via-[#DCD4C3] to-[#4D6B53]/30';
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br ${bg} ${className}`}
      >
        <span className="tabular-telemetry text-[11px] uppercase tracking-[0.22em] text-[#141311]/55">
          KISSA SORA ARCHIVE
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={`kissa-photo ${className}`}
    />
  );
}
