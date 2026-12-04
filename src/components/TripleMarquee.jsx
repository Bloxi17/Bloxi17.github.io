import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { MARQUEE_ROWS } from '../data/portfolioData';

function MarqueeTile({ item }) {
  return (
    <div className="marquee-tile group relative h-[180px] w-[280px] shrink-0 overflow-hidden rounded-2xl border border-[#F5E7C6]/15 bg-[#181818] sm:h-[225px] sm:w-[350px] lg:h-[270px] lg:w-[420px]">
      <img
        src={item.src}
        alt={`${item.name} - ${item.category}`}
        width={420}
        height={270}
        loading="eager"
        decoding="async"
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export function TripleMarquee() {
  const sectionRef = useRef(null);
  const row1Ref = useRef(null);
  const row2Ref = useRef(null);
  const row3Ref = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const commonTrigger = {
        trigger: sectionRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.75,
      };

      // Row 1: RIGHT (+scrollY * 0.4 equivalent proportional scrub)
      gsap.fromTo(
        row1Ref.current,
        { x: -340 },
        { x: 140, ease: 'none', scrollTrigger: commonTrigger }
      );

      // Row 2: LEFT (negative scroll offset)
      gsap.fromTo(
        row2Ref.current,
        { x: -60 },
        { x: -460, ease: 'none', scrollTrigger: commonTrigger }
      );

      // Row 3: RIGHT (positive offset)
      gsap.fromTo(
        row3Ref.current,
        { x: -380 },
        { x: 100, ease: 'none', scrollTrigger: commonTrigger }
      );
    },
    { scope: sectionRef }
  );

  const repeatRow = (items) => [...items, ...items, ...items];

  return (
    <section
      id="tools"
      ref={sectionRef}
      aria-labelledby="tools-heading"
      className="relative overflow-hidden border-t border-[#F5E7C6]/12 bg-[#222222] py-20 md:py-28"
    >
      <div className="mx-auto mb-12 flex max-w-[1440px] flex-col justify-between gap-4 px-5 md:flex-row md:items-end md:px-12">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#FF6D1F]">
            Daily Stack & Studio Weapons
          </p>
          <h2
            id="tools-heading"
            className="text-[clamp(2.5rem,7vw,5.5rem)] font-black uppercase leading-[0.9] tracking-tight text-[#FAF3E1]"
          >
            Tools I Build With
          </h2>
        </div>
        <p className="max-w-xs text-sm font-light text-[#F5E7C6]/75">
          Every workflow bridges rapid agentic coding, precision interface design, and tactile raster craft.
        </p>
      </div>

      {/* Triple-Row Parallax Marquee */}
      <div className="flex flex-col gap-3">
        <div ref={row1Ref} className="flex w-max gap-3 will-change-transform">
          {repeatRow(MARQUEE_ROWS.row1).map((item, idx) => (
            <MarqueeTile key={`r1-${item.id}-${idx}`} item={item} />
          ))}
        </div>

        <div ref={row2Ref} className="flex w-max gap-3 will-change-transform">
          {repeatRow(MARQUEE_ROWS.row2).map((item, idx) => (
            <MarqueeTile key={`r2-${item.id}-${idx}`} item={item} />
          ))}
        </div>

        <div ref={row3Ref} className="flex w-max gap-3 will-change-transform">
          {repeatRow(MARQUEE_ROWS.row3).map((item, idx) => (
            <MarqueeTile key={`r3-${item.id}-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
