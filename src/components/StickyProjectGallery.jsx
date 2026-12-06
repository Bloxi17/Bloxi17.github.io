import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { PROJECTS } from '../data/portfolioData';
import { PulseButton } from './PulseButton';

export function StickyProjectGallery() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.utils.toArray('.project-reveal').forEach((card) => {
        gsap.from(card, {
          y: 30,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 80%',
            once: true,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="relative border-t border-[#7B3F00]/20 bg-[#FAF8F5] px-4 py-24 text-[#3D1C02] md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-[#0047AB]">
              Selected Work
            </p>
            <h2
              id="work-heading"
              className="text-[clamp(2.75rem,10vw,128px)] font-black uppercase leading-[0.86] tracking-tight text-[#3D1C02]"
            >
              Featured Builds
            </h2>
          </div>
          <p className="max-w-xs text-sm font-normal text-[#3D1C02]/75">
            Flagship institutional and interactive 3D web deployments engineered end to end from design system to runtime.
          </p>
        </div>

        {/* Sticky Showcase Stack */}
        <div className="relative space-y-12 pb-6 md:space-y-20 md:pb-12">
          {PROJECTS.map((project) => {
            const { number, title, category, year, liveUrl, summary, stack, images } = project;
            const isExternal = liveUrl.startsWith('http');

            return (
              <article
                key={number}
                className="project-reveal flex flex-col justify-between gap-6 rounded-3xl border-2 border-[#7B3F00] bg-white p-5 shadow-[0_28px_80px_rgba(61,28,2,0.12)] md:sticky md:top-20 md:min-h-[82dvh] md:gap-8 md:p-9"
              >
                {/* Top Bar */}
                <header className="flex flex-col justify-between gap-5 border-b border-[#7B3F00]/20 pb-6 lg:flex-row lg:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.22em]">
                      <span className="text-[#0047AB]">{number}</span>
                      <span className="text-[#7B3F00]/50">/</span>
                      <span className="text-[#7B3F00]">{category}</span>
                      <span className="rounded-full border border-[#7B3F00]/35 bg-[#FAF8F5] px-2.5 py-0.5 text-[10px] text-[#3D1C02]">
                        {year}
                      </span>
                    </div>
                    <h3 className="text-3xl font-black uppercase tracking-tight text-[#3D1C02] sm:text-4xl md:text-5xl">
                      {title}
                    </h3>
                    <p className="max-w-2xl text-sm font-normal leading-relaxed text-[#3D1C02]/80 md:text-base">
                      {summary}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
                    <PulseButton href={liveUrl} external={isExternal}>
                      Live Project
                    </PulseButton>
                    <div className="flex flex-wrap gap-2">
                      {stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-[#7B3F00]/30 bg-[#FAF8F5] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7B3F00]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </header>

                {/* Bottom 12-Column Visual Showcase Grid */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
                  <figure className="group relative overflow-hidden rounded-2xl border border-[#7B3F00]/25 bg-[#FAF8F5] lg:col-span-7">
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <img
                        src={images.primary.src}
                        alt={images.primary.alt}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[#7B3F00]/15 bg-[#FAF8F5] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#3D1C02]/85">
                      <span>{images.primary.label}</span>
                      <span className="text-[#0047AB]">Desktop Live View</span>
                    </figcaption>
                  </figure>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-5">
                    <figure className="group relative overflow-hidden rounded-2xl border border-[#7B3F00]/25 bg-[#FAF8F5]">
                      <div className="aspect-[16/9] w-full overflow-hidden">
                        <img
                          src={images.topSecondary.src}
                          alt={images.topSecondary.alt}
                          loading="eager"
                          decoding="async"
                          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                      <figcaption className="border-t border-[#7B3F00]/15 bg-[#FAF8F5] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3D1C02]/85">
                        {images.topSecondary.label}
                      </figcaption>
                    </figure>

                    <figure className="group relative overflow-hidden rounded-2xl border border-[#7B3F00]/25 bg-[#FAF8F5]">
                      <div className="aspect-[16/9] w-full overflow-hidden">
                        <img
                          src={images.bottomSecondary.src}
                          alt={images.bottomSecondary.alt}
                          loading="eager"
                          decoding="async"
                          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                      <figcaption className="border-t border-[#7B3F00]/15 bg-[#FAF8F5] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3D1C02]/85">
                        {images.bottomSecondary.label}
                      </figcaption>
                    </figure>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
