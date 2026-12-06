import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';

export function MagneticCursor() {
  const cursorRef = useRef(null);
  const [label, setLabel] = useState('');
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);

  // 1. Detect desktop fine pointer capability and toggle native cursor suppression
  useEffect(() => {
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const coarseMq = window.matchMedia('(pointer: coarse)');
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncEnabled = () => {
      const allow = fineMq.matches && !coarseMq.matches && !reducedMq.matches;
      setEnabled(allow);
      document.documentElement.classList.toggle('kissa-cursor-enabled', allow);
    };

    syncEnabled();
    fineMq.addEventListener('change', syncEnabled);
    coarseMq.addEventListener('change', syncEnabled);
    reducedMq.addEventListener('change', syncEnabled);

    return () => {
      fineMq.removeEventListener('change', syncEnabled);
      coarseMq.removeEventListener('change', syncEnabled);
      reducedMq.removeEventListener('change', syncEnabled);
      document.documentElement.classList.remove('kissa-cursor-enabled');
    };
  }, []);

  // 2. Attach GSAP pointer tracking only after the cursor element is mounted
  useEffect(() => {
    if (!enabled) return undefined;
    const el = cursorRef.current;
    if (!el) return undefined;

    gsap.set(el, { xPercent: -50, yPercent: -50, x: window.innerWidth / 2, y: window.innerHeight / 2 });
    const xTo = gsap.quickTo(el, 'x', { duration: 0.16, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.16, ease: 'power3.out' });

    const onMove = (e) => {
      setVisible(true);
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target;
      if (!(target instanceof Element)) return;

      const cursorZone = target.closest('[data-cursor]');
      if (cursorZone) {
        setLabel(cursorZone.getAttribute('data-cursor') || '');
        setHovering(true);
        return;
      }

      const interactive = target.closest('a, button, input[type="range"]');
      if (interactive) {
        setLabel('');
        setHovering(true);
      } else {
        setLabel('');
        setHovering(false);
      }
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[120] select-none transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`flex items-center justify-center rounded-full transition-all duration-200 ease-out ${
          label
            ? 'border border-[#F2EFE9]/40 bg-[#141311] px-3.5 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-[#F2EFE9] shadow-[0_8px_24px_rgba(20,19,17,0.35)]'
            : hovering
              ? 'h-9 w-9 border-2 border-[#4D6B53] bg-[#4D6B53]/20 ring-2 ring-[#F2EFE9]/60'
              : 'h-3.5 w-3.5 bg-[#141311] ring-2 ring-[#F2EFE9] shadow-[0_2px_10px_rgba(20,19,17,0.35)]'
        }`}
      >
        {label ? <span>{label}</span> : null}
      </div>
    </div>
  );
}
