import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { MARQUEE_ROW_A, MARQUEE_ROW_B } from '../data/cafeData';

function MarqueeTrack({ items, direction = 1, trackRef }) {
  const repeated = [...items, ...items, ...items];
  return (
    <div className="overflow-hidden py-2">
      <div
        ref={trackRef}
        data-direction={direction}
        className="flex w-max items-center gap-8 will-change-transform"
      >
        {repeated.map((text, index) => (
          <div key={`${text}-${index}`} className="flex items-center gap-8">
            <span className="tabular-telemetry whitespace-nowrap text-xs font-bold uppercase tracking-[0.22em] text-[#F2EFE9] md:text-sm">
              {text}
            </span>
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                direction > 0 ? 'bg-[#B56738]' : 'bg-[#4D6B53]'
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function RoastMarquee() {
  const containerRef = useRef(null);
  const trackARef = useRef(null);
  const trackBRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const tweenA = gsap.to(trackARef.current, {
        xPercent: -33.333,
        duration: 28,
        ease: 'none',
        repeat: -1,
      });

      const tweenB = gsap.fromTo(
        trackBRef.current,
        { xPercent: -33.333 },
        {
          xPercent: 0,
          duration: 32,
          ease: 'none',
          repeat: -1,
        }
      );

      // Scroll-velocity modulation for responsive physical inertia
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const velocityBoost = Math.min(4.5, Math.abs(self.getVelocity()) / 420);
          const targetScale = 1 + velocityBoost;
          gsap.to([tweenA, tweenB], {
            timeScale: targetScale,
            duration: 0.25,
            overwrite: true,
            onComplete: () => {
              gsap.to([tweenA, tweenB], {
                timeScale: 1,
                duration: 0.7,
                ease: 'power2.out',
              });
            },
          });
        },
      });
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="marquee-pause-zone border-y border-[#141311]/15 bg-[#141311] py-3"
    >
      <MarqueeTrack items={MARQUEE_ROW_A} direction={1} trackRef={trackARef} />
      <div className="mt-1 border-t border-[#F2EFE9]/10 pt-2">
        <MarqueeTrack items={MARQUEE_ROW_B} direction={-1} trackRef={trackBRef} />
      </div>
    </div>
  );
}
