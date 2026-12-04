import { useEffect, useRef } from 'react';

export function MagneticImage({ src, alt, className = '' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reducedMotion.matches) return undefined;

    let rafId = null;

    const handleMouseMove = (event) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const deltaX = event.clientX - centerX;
        const deltaY = event.clientY - centerY;
        const distance = Math.hypot(deltaX, deltaY);

        if (distance < 400) {
          const tx = (deltaX * 0.1).toFixed(2);
          const ty = (deltaY * 0.1).toFixed(2);
          el.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.02)`;
        } else {
          el.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
        }
      });
    };

    const resetTransform = () => {
      if (rafId) cancelAnimationFrame(rafId);
      el.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('blur', resetTransform);
    document.addEventListener('mouseleave', resetTransform);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('blur', resetTransform);
      document.removeEventListener('mouseleave', resetTransform);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`magnetic-frame relative overflow-hidden rounded-t-[300px] rounded-b-[28px] border-2 border-[#7B3F00]/30 bg-[#EFE9DF] will-change-transform ${className}`}
    >
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover object-top brightness-[1.01] contrast-[1.02]"
        loading="eager"
        decoding="async"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FAF8F5]/85 via-transparent to-transparent"
      />
    </div>
  );
}
