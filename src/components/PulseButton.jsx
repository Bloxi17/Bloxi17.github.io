import { ArrowUpRight } from 'lucide-react';

export function PulseButton({
  href,
  children,
  external = false,
  className = '',
  showArrow = true,
  ariaLabel,
}) {
  const relProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};

  return (
    <a
      href={href}
      aria-label={ariaLabel}
      {...relProps}
      className={`pulse-cta inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] md:px-7 md:py-3.5 ${className}`}
    >
      <span className="inline-flex items-center gap-2 whitespace-nowrap">{children}</span>
      {showArrow && <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
    </a>
  );
}
