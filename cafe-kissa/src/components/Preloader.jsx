import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';

const SESSION_KEY = 'kissa_sora_intro_seen';

export function Preloader({ onComplete }) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [progress, setProgress] = useState(0);
  const overlayRef = useRef(null);
  const pathRef = useRef(null);
  const finishedRef = useRef(false);

  const finishIntro = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage failures
    }
    const overlay = overlayRef.current;
    if (!overlay) {
      setVisible(false);
      onComplete?.();
      return;
    }
    gsap.to(overlay, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.65,
      ease: 'power4.inOut',
      onComplete: () => {
        setVisible(false);
        onComplete?.();
      },
    });
  };

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return undefined;
    }

    const counter = { val: 0 };
    const tl = gsap.timeline();

    if (pathRef.current) {
      const len = pathRef.current.getTotalLength();
      gsap.set(pathRef.current, { strokeDasharray: len, strokeDashoffset: len });
      tl.to(
        pathRef.current,
        {
          strokeDashoffset: 0,
          duration: 0.78,
          ease: 'power2.inOut',
        },
        0
      );
    }

    tl.to(
      counter,
      {
        val: 100,
        duration: 0.82,
        ease: 'power2.out',
        onUpdate: () => setProgress(Math.round(counter.val)),
        onComplete: () => finishIntro(),
      },
      0
    );

    return () => {
      tl.kill();
    };
    // Run once on mount when preloader is active
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#141311] p-6 text-[#F2EFE9] md:p-10"
      aria-label="Loading Kissa Sora experience"
    >
      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2EFE9]/60">
        <span>KISSA SORA · KYOTO</span>
        <button
          type="button"
          onClick={finishIntro}
          className="rounded-full border border-[#F2EFE9]/20 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F2EFE9]/80 transition-colors hover:border-[#F2EFE9] hover:text-[#F2EFE9]"
        >
          Skip Intro
        </button>
      </div>

      <div className="mx-auto flex flex-col items-center gap-6">
        <svg
          viewBox="0 0 120 120"
          className="h-24 w-24"
          fill="none"
          aria-hidden="true"
        >
          <path
            ref={pathRef}
            d="M22 28 H98 L72 74 H48 L22 28 Z M40 82 H80 M60 28 V74 M42 28 L52 74 M78 28 L68 74"
            stroke="#F2EFE9"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="94" r="3" fill="#4D6B53" />
        </svg>
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#9CC0A3]">
            Calibrating Shigaraki Vessel
          </p>
        </div>
      </div>

      <div className="flex items-end justify-between border-t border-[#F2EFE9]/15 pt-4">
        <span className="text-[11px] uppercase tracking-[0.2em] text-[#F2EFE9]/55">
          Extraction Telemetry Ready
        </span>
        <span className="tabular-telemetry text-4xl font-black tracking-tight text-[#F2EFE9] md:text-6xl">
          {String(progress).padStart(3, '0')}
        </span>
      </div>
    </div>
  );
}
