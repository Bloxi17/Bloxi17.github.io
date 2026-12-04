import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { FEATURED_PROJECT } from '../data/portfolioData';
import { PulseButton } from './PulseButton';

export function StickyProjectGallery() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.from('.project-reveal', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  const { number, title, category, year, liveUrl, summary, stack, images } = FEATURED_PROJECT;

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="relative border-t border-[#F5E7C6]/12 bg-[#222222] px-4 py-24 text-[#FAF3E1] md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#FF6D1F]">
              Selected Work
            </p>
            <h2
              id="work-heading"
              className="text-[clamp(2.75rem,10vw,128px)] font-black uppercase leading-[0.86] tracking-tight text-[#FAF3E1]"
            >
              Featured Build
            </h2>
          </div>
          <p className="max-w-xs text-sm font-light text-[#F5E7C6]/75">
            One flagship institutional deployment engineered end to end from design system to custom CMS.
          </p>
        </div>

        {/* Sticky Showcase Wrapper (85vh-feel card anchored cleanly on desktop during scroll) */}
        <div className="relative pb-6 md:min-h-[108dvh] md:pb-12">
          <article className="project-reveal flex flex-col justify-between gap-6 rounded-3xl border-2 border-[#FF6D1F] bg-[#181818] p-5 shadow-[0_28px_80px_rgba(0,0,0,0.65)] md:sticky md:top-20 md:min-h-[82dvh] md:gap-8 md:p-9">
            {/* Top Bar */}
            <header className="flex flex-col justify-between gap-5 border-b border-[#F5E7C6]/12 pb-6 lg:flex-row lg:items-center">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em]">
                  <span className="text-[#FF6D1F]">{number}</span>
                  <span className="text-[#F5E7C6]/45">/</span>
                  <span className="text-[#F5E7C6]/75">{category}</span>
                  <span className="rounded-full border border-[#F5E7C6]/20 px-2.5 py-0.5 text-[10px] text-[#FAF3E1]">
                    {year}
                  </span>
                </div>
                <h3 className="text-3xl font-black uppercase tracking-tight text-[#FAF3E1] sm:text-4xl md:text-5xl">
                  {title}
                </h3>
                <p className="max-w-2xl text-sm font-light leading-relaxed text-[#F5E7C6]/80 md:text-base">
                  {summary}
                </p>
              </div>

              <div className="flex flex-col items-start gap-4 lg:items-end shrink-0">
                <PulseButton href={liveUrl} external>
                  Live Project
                </PulseButton>
                <div className="flex flex-wrap gap-2">
                  {stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[#F5E7C6]/15 bg-[#222222] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5E7C6]/85"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </header>

            {/* Bottom 12-Column Visual Showcase Grid: 7 Cols Primary + 5 Cols Two Stacked */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
              <figure className="group relative overflow-hidden rounded-2xl border border-[#F5E7C6]/15 bg-[#222222] lg:col-span-7">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={images.primary.src}
                    alt={images.primary.alt}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F5E7C6]/10 bg-[#181818]/90 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F5E7C6]/80">
                  <span>{images.primary.label}</span>
                  <span className="text-[#FF6D1F]">Desktop Live View</span>
                </figcaption>
              </figure>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-5">
                <figure className="group relative overflow-hidden rounded-2xl border border-[#F5E7C6]/15 bg-[#222222]">
                  <div className="aspect-[16/9] w-full overflow-hidden">
                    <img
                      src={images.topSecondary.src}
                      alt={images.topSecondary.alt}
                      loading="eager"
                      decoding="async"
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <figcaption className="border-t border-[#F5E7C6]/10 bg-[#181818]/90 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F5E7C6]/80">
                    {images.topSecondary.label}
                  </figcaption>
                </figure>

                <figure className="group relative overflow-hidden rounded-2xl border border-[#F5E7C6]/15 bg-[#222222]">
                  <div className="aspect-[16/9] w-full overflow-hidden">
                    <img
                      src={images.bottomSecondary.src}
                      alt={images.bottomSecondary.alt}
                      loading="eager"
                      decoding="async"
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <figcaption className="border-t border-[#F5E7C6]/10 bg-[#181818]/90 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F5E7C6]/80">
                    {images.bottomSecondary.label}
                  </figcaption>
                </figure>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
