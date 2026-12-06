import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { RITUAL_STAGES } from '../data/cafeData';
import { EditorialImage } from './EditorialImage';

const SCRUB_STATEMENT =
  'Every extraction begins hours before water touches ceramic. We track roast heat momentum, align ninety-eight-millimeter burrs to ten-micron tolerances, and let carbon dioxide bloom in sculpted Shigaraki stoneware so each cup drinks like spring water carrying orchard fruit.';

export function PinnedPopGallery() {
  const sectionRef = useRef(null);
  const pinColumnRef = useRef(null);
  const galleryColumnRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      // Scrubbing word-by-word text reveal (0.1 -> 1.0 opacity)
      gsap.fromTo(
        '.scrub-word',
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 55%',
            end: 'bottom 75%',
            scrub: true,
          },
        }
      );

      // GSAP Split Scroll Pinning on desktop viewports
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.to(pinColumnRef.current, {
          scrollTrigger: {
            trigger: galleryColumnRef.current,
            start: 'top 120px',
            end: 'bottom 82%',
            pin: pinColumnRef.current,
            pinSpacing: false,
          },
        });
      });

      // Pop-up Image Scale & Clip-Path Reveal + Smooth Exit Dimming
      const cards = gsap.utils.toArray('.ritual-pop-plate');
      cards.forEach((card) => {
        const imgFrame = card.querySelector('.ritual-image-mask');
        gsap.fromTo(
          card,
          { scale: 0.8, opacity: 0.18, y: 48 },
          {
            scale: 1,
            opacity: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              end: 'top 38%',
              scrub: 0.6,
            },
          }
        );

        if (imgFrame) {
          gsap.fromTo(
            imgFrame,
            { clipPath: 'inset(18% 8% 18% 8% round 28px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 28px)',
              ease: 'power2.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 86%',
                end: 'top 42%',
                scrub: 0.6,
              },
            }
          );
        }

        // Smooth fade & darken as plate exits top of viewport
        gsap.to(card, {
          opacity: 0.22,
          scale: 0.94,
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            start: 'bottom 42%',
            end: 'bottom 6%',
            scrub: true,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  const words = SCRUB_STATEMENT.split(' ');

  return (
    <section
      id="ritual"
      ref={sectionRef}
      className="relative border-t border-[#141311]/12 bg-[#EAE4D7]/55 py-28 md:py-44"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-14 px-5 md:px-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Pinned Narrative with Scrubbing Word Reveal */}
        <div className="lg:col-span-5">
          <div ref={pinColumnRef} className="space-y-7">
            <h2 className="text-[clamp(2.2rem,4vw,3.75rem)] font-black tracking-[-0.03em] leading-[1.02] text-[#141311]">
              Scroll through four stages of extraction.
            </h2>

            <p className="text-lg font-medium leading-relaxed text-[#141311] md:text-2xl md:leading-[1.45]">
              {words.map((word, idx) => (
                <span key={`${word}-${idx}`} className="scrub-word inline-block mr-[0.28em]">
                  {word}
                </span>
              ))}
            </p>

            <div className="flex items-center gap-4 border-t border-[#141311]/15 pt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#4D6B53]">
              <span className="h-2 w-2 rounded-full bg-[#4D6B53]" aria-hidden="true" />
              <span>Continuous Scroll Choreography</span>
            </div>
          </div>
        </div>

        {/* Right Pop-Up Photography Plates */}
        <div ref={galleryColumnRef} className="space-y-16 lg:col-span-7 lg:space-y-24">
          {RITUAL_STAGES.map((stage, index) => (
            <article
              key={stage.id}
              className={`ritual-pop-plate group relative overflow-hidden rounded-[2rem] border border-[#141311]/15 bg-[#F2EFE9] p-5 shadow-[0_24px_60px_rgba(20,19,17,0.1)] md:p-7 ${
                index % 2 === 1 ? 'lg:ml-10' : 'lg:mr-6'
              }`}
            >
              <div className="ritual-image-mask aspect-[16/10] w-full overflow-hidden rounded-[1.5rem] bg-[#EAE4D7]">
                <EditorialImage
                  src={stage.image}
                  alt={stage.alt}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-md">
                  <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#4D6B53]">
                    <span className="tabular-telemetry">{stage.step}</span>
                    <span aria-hidden="true">/</span>
                    <span>{stage.spec}</span>
                  </div>
                  <h3 className="mt-2 text-2xl font-black tracking-tight text-[#141311] md:text-3xl">
                    {stage.label}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#141311]/75">
                    {stage.caption}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
