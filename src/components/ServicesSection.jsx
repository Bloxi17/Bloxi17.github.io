import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { SERVICES } from '../data/portfolioData';

export function ServicesSection() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.from('.service-row-anim', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className="bg-[#FAF8F5] px-5 py-24 text-[#3D1C02] md:px-12 md:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        <h2
          id="services-heading"
          className="mb-14 text-center text-[clamp(3rem,12vw,160px)] font-black uppercase leading-[0.86] tracking-tight text-[#3D1C02] md:mb-24"
        >
          Services
        </h2>

        <div className="border-b border-[#7B3F00]/20">
          {SERVICES.map((service) => (
            <article
              key={service.num}
              className="service-row service-row-anim group grid grid-cols-1 items-center gap-4 border-t border-[#7B3F00]/20 px-3 py-7 md:grid-cols-[auto_1fr_1.15fr] md:gap-10 md:px-6 md:py-10 md:hover:px-9"
            >
              <span
                aria-hidden="true"
                className="text-[clamp(2.5rem,9vw,7.5rem)] font-black leading-none tracking-tight text-[#3D1C02]/20 transition-colors duration-300 group-hover:text-[#0047AB]/55"
              >
                {service.num}
              </span>

              <div>
                <h3 className="text-2xl font-semibold tracking-tight text-[#3D1C02] md:text-4xl">
                  {service.title}
                </h3>
                <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#7B3F00]">
                  {service.tools}
                </p>
              </div>

              <p className="max-w-xl text-base font-normal leading-relaxed text-[#3D1C02]/80 md:text-lg">
                {service.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
