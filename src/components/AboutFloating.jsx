import { useRef } from 'react';
import { Sparkles, Layers, Code2, Cpu } from 'lucide-react';
import { gsap, useGSAP } from '../lib/gsap';
import { PROFILE } from '../data/portfolioData';

const FLOATING_BADGES = [
  {
    id: 'tl',
    label: 'Antigravity',
    tag: 'IDE',
    Icon: Sparkles,
    position: 'top-8 left-4 sm:top-12 sm:left-10 lg:left-20',
    delay: 0.1,
    driftY: -22,
  },
  {
    id: 'tr',
    label: 'Photoshop',
    tag: 'Ps',
    Icon: Layers,
    position: 'top-8 right-4 sm:top-12 sm:right-10 lg:right-20',
    delay: 0.2,
    driftY: -30,
  },
  {
    id: 'bl',
    label: 'Canva + Figma',
    tag: 'UI',
    Icon: Code2,
    position: 'bottom-8 left-4 sm:bottom-12 sm:left-10 lg:left-20',
    delay: 0.2,
    driftY: 24,
  },
  {
    id: 'br',
    label: 'Claude + GSAP',
    tag: 'AI',
    Icon: Cpu,
    position: 'bottom-8 right-4 sm:bottom-12 sm:right-10 lg:right-20',
    delay: 0.3,
    driftY: 30,
  },
];

export function AboutFloating() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.from('.about-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });

      const badges = gsap.utils.toArray('.floating-corner-badge');
      badges.forEach((badge, idx) => {
        const cfg = FLOATING_BADGES[idx];
        gsap.from(badge, {
          opacity: 0,
          scale: 0.9,
          duration: 0.8,
          delay: cfg.delay,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });

        gsap.to(badge, {
          y: cfg.driftY,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative flex min-h-[78dvh] items-center justify-center overflow-hidden border-t border-[#7B3F00]/45 bg-[#3D1C02] px-6 py-36 text-[#FAF8F5] md:py-44"
    >
      {/* Four Corner Floating Tool Badges */}
      {FLOATING_BADGES.map(({ id, label, tag, Icon, position }) => (
        <div
          key={id}
          aria-hidden="true"
          className={`floating-corner-badge pointer-events-none absolute ${position} z-10 flex items-center gap-2.5 rounded-2xl border border-[#7B3F00]/65 bg-[#2A1201]/95 px-3.5 py-2.5 shadow-[0_14px_36px_rgba(0,0,0,0.35)]`}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0047AB] text-[#FAF8F5]">
            <Icon className="h-4 w-4" />
          </span>
          <div className="hidden text-left sm:block">
            <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#8CC0FF]">
              {tag}
            </span>
            <span className="block text-xs font-medium text-[#FAF8F5]">{label}</span>
          </div>
        </div>
      ))}

      {/* Centered Medium 1.4rem Statement Block */}
      <div className="about-reveal relative z-20 mx-auto max-w-2xl text-center">
        <p
          id="about-heading"
          className="mb-5 inline-block rounded-full bg-[#0047AB] px-4 py-1 text-xs font-bold uppercase tracking-[0.24em] text-[#FAF8F5]"
        >
          About Ainesh
        </p>
        <p className="text-[1.4rem] font-medium leading-[1.6] tracking-[-0.01em] text-[#FAF8F5]">
          {PROFILE.aboutStatement}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F5]/90">
          {['Antigravity', 'Photoshop', 'Canva', 'Claude', 'React', 'GSAP'].map((tool) => (
            <span
              key={tool}
              className="rounded-full border border-[#7B3F00]/75 bg-[#2A1201] px-3.5 py-1.5"
            >
              {tool}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
