import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { BENTO_CARDS, INLINE_IMAGES } from '../data/cafeData';
import { EditorialImage } from './EditorialImage';

export function BentoShowcase() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.from('.bento-pop-card', {
        scale: 0.84,
        y: 48,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'back.out(1.25)',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.bento-grid-container',
          start: 'top 80%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="craft"
      ref={sectionRef}
      className="relative py-28 md:py-40"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="mb-14 flex flex-col justify-between gap-6 md:mb-20 md:flex-row md:items-end">
          <h2 className="max-w-5xl text-[clamp(2.2rem,4.4vw,4.25rem)] font-black tracking-[-0.03em] leading-[1.02] text-[#141311]">
            Stone-milled{' '}
            <span
              className="mx-1 inline-block h-[0.74em] w-[1.6em] rounded-full border border-[#141311]/20 bg-cover bg-center align-middle"
              style={{ backgroundImage: `url(${INLINE_IMAGES.matchaPill.src})` }}
              aria-hidden="true"
            />{' '}
            rituals measured to the tenth of a degree.
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-[#141311]/70 md:text-base">
            Every vessel, mineral profile, and fermentation lot is tuned for high clarity rather than roast bitterness.
          </p>
        </div>

        {/* Mathematically gapless 12-column dense Bento Grid (Row1-2: 14+5+5=24, Row3: 4+8=12) */}
        <div className="bento-grid-container grid grid-flow-dense grid-cols-1 gap-5 lg:grid-cols-12">
          {BENTO_CARDS.map((card) => {
            const isDark = card.tone === 'dark';
            const isMatcha = card.tone === 'matcha';
            const surfaceClass = isDark
              ? 'bg-[#141311] text-[#F2EFE9] border-[#141311]'
              : isMatcha
                ? 'bg-[#4D6B53] text-[#F2EFE9] border-[#4D6B53]'
                : 'bg-[#EAE4D7] text-[#141311] border-[#141311]/15';

            return (
              <article
                key={card.id}
                data-cursor="INSPECT"
                className={`bento-pop-card group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border p-6 md:p-8 ${surfaceClass} ${card.spanClass}`}
              >
                <div className="absolute inset-0 overflow-hidden">
                  <EditorialImage
                    src={card.image}
                    alt={card.alt}
                    tone={isDark ? 'dark' : 'light'}
                    className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                      isDark ? 'opacity-45' : isMatcha ? 'opacity-30 mix-blend-luminosity' : 'opacity-25'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 ${
                      isDark
                        ? 'bg-gradient-to-t from-[#141311] via-[#141311]/70 to-[#141311]/30'
                        : isMatcha
                          ? 'bg-gradient-to-t from-[#4D6B53] via-[#4D6B53]/75 to-[#4D6B53]/35'
                          : 'bg-gradient-to-t from-[#EAE4D7] via-[#EAE4D7]/82 to-[#EAE4D7]/45'
                    }`}
                  />
                </div>

                <div className="relative z-10 flex items-center justify-between gap-3">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-[0.2em] ${
                      isDark || isMatcha ? 'text-[#F2EFE9]/80' : 'text-[#4D6B53]'
                    }`}
                  >
                    {card.tag}
                  </span>
                  <span
                    className={`tabular-telemetry rounded-full border px-3 py-1 text-[11px] font-bold ${
                      isDark || isMatcha
                        ? 'border-[#F2EFE9]/25 bg-[#F2EFE9]/10 text-[#F2EFE9]'
                        : 'border-[#141311]/20 bg-[#F2EFE9]/80 text-[#141311]'
                    }`}
                  >
                    {card.metric}
                  </span>
                </div>

                <div className="relative z-10 mt-14 max-w-lg">
                  <h3 className="text-2xl font-black tracking-tight md:text-3xl">
                    {card.title}
                  </h3>
                  <p
                    className={`mt-2.5 text-sm leading-relaxed ${
                      isDark || isMatcha ? 'text-[#F2EFE9]/80' : 'text-[#141311]/75'
                    }`}
                  >
                    {card.subtitle}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
