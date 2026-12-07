import { useEffect, useRef } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { gsap, useGSAP } from '../lib/gsap';
import { DripperScene } from '../three/DripperScene';
import { INLINE_IMAGES } from '../data/cafeData';
import { kissaAudio } from '../audio/kissaAudio';
import { Magnetic } from './Magnetic';

export function HeroSplit({ introReady }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new DripperScene(canvas, { reducedMotion });
    sceneRef.current = scene;

    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  useGSAP(
    () => {
      if (!introReady) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.from('.hero-enter', {
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const scrollProxy = { explode: 0 };
      gsap.to(scrollProxy, {
        explode: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
        onUpdate: () => {
          if (sceneRef.current) {
            sceneRef.current.setParams({ explode: scrollProxy.explode });
          }
        },
      });
    },
    { scope: sectionRef, dependencies: [introReady] }
  );

  const handlePointerDown = (e) => {
    sceneRef.current?.startDrag(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!sceneRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    sceneRef.current.setPointer(nx, ny);
    sceneRef.current.moveDrag(e.clientX, e.clientY);
  };

  const handlePointerUpOrLeave = () => {
    if (!sceneRef.current) return;
    sceneRef.current.endDrag();
    sceneRef.current.setPointer(0, 0);
  };

  return (
    <section
      id="vessel"
      ref={sectionRef}
      className="washi-grain relative flex min-h-[92dvh] items-center border-t border-[#141311]/15 py-24 md:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-0 h-[42vw] max-h-[540px] w-[42vw] max-w-[540px] rounded-full bg-[#4D6B53]/12 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-12 h-[34vw] max-h-[420px] w-[34vw] max-w-[420px] rounded-full bg-[#B56738]/10 blur-[110px]"
      />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 md:px-10 lg:grid-cols-12 lg:gap-8">
        {/* Left: Editorial Split Headline (max-w-6xl, strictly 2-3 lines) */}
        <div className="relative z-10 lg:col-span-7">
          <h2 className="hero-enter max-w-6xl text-[clamp(2.85rem,5.4vw,5.4rem)] font-black tracking-[-0.03em] leading-[0.98] text-[#141311]">
            Kyoto precision{' '}
            <span
              className="mx-1 inline-block h-[0.72em] w-[1.65em] rounded-full border border-[#141311]/20 bg-cover bg-center align-middle shadow-sm"
              style={{ backgroundImage: `url(${INLINE_IMAGES.dripperPill.src})` }}
              aria-hidden="true"
            />{' '}
            for slow pour coffee and Uji tea.
          </h2>

          <p className="hero-enter mt-7 max-w-xl text-base leading-relaxed text-[#141311]/75 md:text-lg">
            At Kissa Sora, every Shigaraki ceramic dripper, roast curve, and stone-milled Uji
            matcha bowl is calibrated in real time before a single drop hits glass.
          </p>

          <div className="hero-enter mt-10 flex flex-wrap items-center gap-4">
            <Magnetic>
              <a
                href="#brew-lab"
                onClick={() => kissaAudio.playCeramicTap()}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#141311] px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#F2EFE9] shadow-[0_14px_34px_rgba(20,19,17,0.2)] transition-all duration-300 hover:bg-[#4D6B53] active:scale-95"
              >
                <span>Open Brew Lab</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Magnetic>

            <Magnetic strength={0.18}>
              <a
                href="#menu"
                onClick={() => kissaAudio.playCeramicTap()}
                className="inline-flex items-center gap-2 rounded-full border border-[#141311]/25 bg-[#EAE4D7] px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#141311] transition-all duration-300 hover:border-[#141311] active:scale-95"
              >
                <span>Tasting Menu</span>
              </a>
            </Magnetic>
          </div>
        </div>

        {/* Right: Interactive Drag-to-Orbit 3D Fluted Ceramic Dripper & Bean Constellation */}
        <div
          className="hero-enter relative lg:col-span-5"
          data-cursor="DRAG 3D"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrLeave}
          onPointerLeave={handlePointerUpOrLeave}
          onDoubleClick={() => {
            kissaAudio.playCeramicTap();
            sceneRef.current?.resetOrbit();
          }}
        >
          <div className="relative h-[410px] w-full overflow-hidden rounded-[2.25rem] border border-[#141311]/12 bg-gradient-to-b from-[#EAE4D7]/80 via-[#F2EFE9]/50 to-[#EAE4D7]/90 shadow-[0_32px_70px_rgba(20,19,17,0.12)] sm:h-[490px] lg:h-[560px]">
            <canvas
              ref={canvasRef}
              aria-label="Interactive 3D fluted ceramic pour-over dripper and orbiting roasted coffee beans. Drag to rotate or double click to reset."
              className="block h-full w-full select-none"
            />
            <div className="pointer-events-none absolute right-5 bottom-4 left-5 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-[#141311]/55">
              <span>Drag to Orbit · Dbl-Click Reset</span>
              <span className="tabular-telemetry">Scroll to Explode</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
