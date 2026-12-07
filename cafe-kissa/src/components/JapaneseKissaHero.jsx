import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, RotateCcw } from 'lucide-react';
import { rollLayer } from '../hero-fx/roll';
import { brushStroke } from '../hero-fx/stroke';
import { kissaAudio } from '../audio/kissaAudio';
import { Magnetic } from './Magnetic';

const ENSO_PATH = {
  circle: { centre: [0.5125, 0.4978], r: 0.431, start: 30, sweep: -326 },
  width: 0.1899,
};

const ENSO_SIZE = [1091, 1100];
const BRUSH_TIP = [0, 900];

const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
const easeSnappy = (u) => 1 - (1 - u) ** 3;

export function JapaneseKissaHero({ introReady }) {
  const heroRef = useRef(null);
  const sheetRef = useRef(null);
  const paperFallbackRef = useRef(null);
  const wordsRef = useRef(null);
  const frontRef = useRef(null);

  const fxRef = useRef({
    roll: null,
    stroke: null,
    cancelled: false,
    hasPlayed: false,
    rafIds: [],
    timers: [],
  });
  const introReadyRef = useRef(introReady);
  introReadyRef.current = introReady;

  const [stepLabel, setStepLabel] = useState('Washi Scroll Ready');
  const [playing, setPlaying] = useState(false);

  const applyTextWipe = (p) => {
    const el = wordsRef.current;
    if (!el) return;
    if (p <= 0) {
      el.style.opacity = '0';
      return;
    }
    el.style.opacity = '1';
    if (p >= 1) {
      el.style.maskImage = 'none';
      el.style.webkitMaskImage = 'none';
      return;
    }
    const eased = easeInOut(p);
    const soft = 16;
    const stop = -soft + (100 + soft) * eased;
    const mask = `linear-gradient(180deg, #000 ${stop}%, transparent ${stop + soft}%)`;
    el.style.maskImage = mask;
    el.style.webkitMaskImage = mask;
  };

  const animateStep = (durSec, fn) =>
    new Promise((resolve) => {
      const t0 = performance.now();
      const tick = (now) => {
        if (fxRef.current.cancelled) {
          resolve();
          return;
        }
        const u = Math.min(1, (now - t0) / (durSec * 1000));
        fn(u);
        if (u < 1) {
          const id = requestAnimationFrame(tick);
          fxRef.current.rafIds.push(id);
        } else {
          resolve();
        }
      };
      const id = requestAnimationFrame(tick);
      fxRef.current.rafIds.push(id);
    });

  const waitSec = (sec) =>
    new Promise((resolve) => {
      const id = setTimeout(resolve, sec * 1000);
      fxRef.current.timers.push(id);
    });

  const runLadder = async ({ immediate = false } = {}) => {
    const { roll, stroke } = fxRef.current;
    if (!roll || !stroke) return;
    fxRef.current.hasPlayed = true;

    if (immediate) {
      applyTextWipe(1);
      roll.set(1);
      stroke.set(1);
      setStepLabel('Sumi-e Enso Complete');
      setPlaying(false);
      return;
    }

    setPlaying(true);
    applyTextWipe(0);
    roll.set(0);
    stroke.set(0);
    setStepLabel('01 · Calligraphy Wipe');

    await waitSec(0.45);
    if (fxRef.current.cancelled) return;
    await animateStep(0.75, (u) => applyTextWipe(u));

    await waitSec(0.28);
    if (fxRef.current.cancelled) return;
    setStepLabel('02 · 3D Washi Scroll Curl');
    await animateStep(0.85, (u) => roll.set(easeSnappy(u)));

    await waitSec(0.25);
    if (fxRef.current.cancelled) return;
    setStepLabel('03 · Sumi-e Enso Brush');
    await animateStep(1.05, (u) => stroke.set(u));

    if (!fxRef.current.cancelled) {
      setStepLabel('Ichigo Ichie · One Pour');
      setPlaying(false);
    }
  };

  useEffect(() => {
    const heroEl = heroRef.current;
    const sheetEl = sheetRef.current;
    const frontEl = frontRef.current;
    if (!heroEl || !sheetEl || !frontEl) return undefined;

    fxRef.current.cancelled = false;
    let mounted = true;

    const setup = async () => {
      await document.fonts.ready;

      const roll = await rollLayer(sheetEl, {
        source: './hero-fx/paper.jpg',
        ends: 'x',
        zone: 0.19,
        angle: 78,
        perspective: 0.9,
        fade: 0.58,
        behind: '#120e0b',
      });

      if (!mounted) {
        roll.dispose();
        return;
      }

      if (paperFallbackRef.current) {
        paperFallbackRef.current.style.opacity = '0';
      }

      const computeBox = () => {
        const sr = sheetEl.getBoundingClientRect();
        const fr = frontEl.getBoundingClientRect();
        const x = sr.left - fr.left;
        const y = sr.top - fr.top;
        const w = sr.width;
        const h = sr.height;
        const wide = w > 640;
        const bw = wide ? Math.min(w * 0.3, h * 0.72) : Math.min(w * 0.44, h * 0.64);
        const bh = (bw * ENSO_SIZE[1]) / ENSO_SIZE[0];
        return wide
          ? [x + w * 0.47, y + (h - bh) * 0.5, bw]
          : [x + w * 0.36, y + (h - bh) * 0.52, bw];
      };

      const stroke = await brushStroke(frontEl, {
        ink: './hero-fx/enso.webp',
        path: ENSO_PATH,
        box: computeBox,
        rotate: -3,
        brush: {
          src: './hero-fx/brush.webp',
          tip: BRUSH_TIP,
          height: () => Math.min(sheetEl.clientHeight * 0.85, 380),
          rest: [280, -440],
        },
      });

      if (!mounted) {
        roll.dispose();
        stroke.dispose();
        return;
      }

      fxRef.current.roll = roll;
      fxRef.current.stroke = stroke;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        runLadder({ immediate: true });
      } else if (introReadyRef.current && !fxRef.current.hasPlayed) {
        runLadder({ immediate: false });
      }
    };

    setup().catch(() => {
      // Fallback safely to flat Washi paper if WebGL2 unavailable
      applyTextWipe(1);
    });

    return () => {
      mounted = false;
      fxRef.current.cancelled = true;
      fxRef.current.rafIds.forEach((id) => cancelAnimationFrame(id));
      fxRef.current.timers.forEach((id) => clearTimeout(id));
      fxRef.current.roll?.dispose();
      fxRef.current.stroke?.dispose();
      fxRef.current.roll = null;
      fxRef.current.stroke = null;
    };
    // Initialize WebGL scroll and brush canvas once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!introReady) return;
    if (!fxRef.current.roll || !fxRef.current.stroke || fxRef.current.hasPlayed) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    runLadder({ immediate: reduced });
    // Trigger ladder sequence once preloader completes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introReady]);

  const handleReplay = () => {
    if (playing) return;
    kissaAudio.playCeramicTap();
    fxRef.current.rafIds.forEach((id) => cancelAnimationFrame(id));
    fxRef.current.timers.forEach((id) => clearTimeout(id));
    fxRef.current.rafIds = [];
    fxRef.current.timers = [];
    fxRef.current.cancelled = false;
    runLadder({ immediate: false });
  };

  return (
    <section
      id="top"
      ref={heroRef}
      aria-label="Kissa Sora Japanese Washi Scroll & Sumi-e Hero"
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[radial-gradient(120%_90%_at_50%_34%,#211A14_0%,#120E0B_75%)] px-5 pt-24 pb-10 text-[#EFE6D2] md:px-10 md:pt-28 md:pb-12"
    >
      {/* Centered Japanese Washi Scroll Stage */}
      <div className="relative mx-auto flex w-full max-w-6xl flex-1 items-center justify-center py-4">
        <div
          ref={sheetRef}
          className="relative h-[min(450px,47dvh)] w-full max-w-[1120px]"
        >
          {/* Fallback flat paper texture visible until WebGL2 rollLayer mounts */}
          <div
            ref={paperFallbackRef}
            className="absolute inset-0 bg-cover bg-center shadow-[0_34px_75px_-18px_rgba(0,0,0,0.85)]"
            style={{ backgroundImage: "url('./hero-fx/paper.jpg')" }}
          />
        </div>

        {/* Step 1: Vertical Japanese Inscription + Cinnabar Hanko Seal (inside flat middle) */}
        <div
          ref={wordsRef}
          aria-hidden="true"
          style={{ mixBlendMode: 'multiply', opacity: 0 }}
          className="pointer-events-none absolute top-1/2 left-[16%] flex -translate-y-1/2 items-end gap-3 select-none sm:left-[21%] md:left-[23%]"
        >
          <span
            style={{
              writingMode: 'vertical-rl',
              fontFamily: '"Shippori Mincho", serif',
            }}
            className="text-[clamp(2.4rem,5.2vw,4.8rem)] font-semibold tracking-[0.2em] text-[#1B1917]/55 leading-none"
          >
            一期一会
          </span>
          <div className="mb-1 flex flex-col items-center gap-1.5">
            <span
              style={{ fontFamily: '"Shippori Mincho", serif' }}
              className="flex h-8 w-8 items-center justify-center border-2 border-[#C2412D]/85 text-sm font-bold text-[#C2412D]/90"
            >
              空
            </span>
            <span className="tabular-telemetry text-[9px] font-bold uppercase tracking-[0.18em] text-[#1B1917]/45">
              KYOTO
            </span>
          </div>
        </div>

        {/* Step 3: Live Sumi-e Brush & Enso Ink Overlay */}
        <div ref={frontRef} className="pointer-events-none absolute inset-0 z-20" />
      </div>

      {/* Bottom Editorial Lockup (completely clear of Washi scroll & brushstroke) */}
      <div className="relative z-30 mx-auto flex w-full max-w-6xl flex-col justify-between gap-6 border-t border-[#EFE6D2]/12 pt-6 lg:flex-row lg:items-end">
        <div>
          <p className="tabular-telemetry mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#9CC0A3]">
            喫茶 空 · Nakagyo-ku, Kyoto · 35.0116° N
          </p>
          <h1 className="max-w-3xl text-[clamp(2.3rem,5vw,4.5rem)] font-black tracking-[-0.03em] leading-[0.95] text-[#EFE6D2]">
            Silence in every pour.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Magnetic>
            <a
              href="#brew-lab"
              onClick={() => kissaAudio.playCeramicTap()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#4D6B53] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#F2EFE9] shadow-[0_12px_30px_rgba(0,0,0,0.4)] transition-colors duration-200 hover:bg-[#5E8265] active:scale-97"
            >
              <span>Enter Brew Lab</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </Magnetic>

          <a
            href="#vessel"
            onClick={() => kissaAudio.playCeramicTap()}
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#EFE6D2]/25 px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#EFE6D2]/90 transition-colors duration-200 hover:border-[#EFE6D2]"
          >
            3D Vessel
          </a>

          <button
            type="button"
            onClick={handleReplay}
            disabled={playing}
            title={stepLabel}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#EFE6D2]/15 bg-[#EFE6D2]/[0.06] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#EFE6D2]/80 transition-colors duration-200 hover:border-[#EFE6D2]/40 disabled:opacity-50"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${playing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{playing ? stepLabel : 'Replay Brush'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
