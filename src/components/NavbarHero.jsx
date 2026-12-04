import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { gsap, useGSAP } from '../lib/gsap';
import { PROFILE } from '../data/portfolioData';
import { MagneticImage } from './MagneticImage';
import { PulseButton } from './PulseButton';

const LEFT_LINKS = [
  { label: 'Toolkit', href: '#tools' },
  { label: 'About', href: '#about' },
];

const RIGHT_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
];

export function NavbarHero() {
  const heroRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.from('.hero-stagger', {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: heroRef }
  );

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <div ref={heroRef} className="relative min-h-[100dvh] flex flex-col justify-between bg-[#222222] text-[#FAF3E1] overflow-hidden">
      {/* Subtle warm radial depth anchored behind the arch portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[70vw] max-h-[680px] w-[70vw] max-w-[680px] rounded-full bg-[#FF6D1F]/[0.08] blur-[110px]"
      />

      {/* Split Navigation */}
      <header className="relative z-40 w-full px-5 pt-5 md:px-12 md:pt-7">
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-[1440px] items-center justify-between md:grid md:grid-cols-[1fr_minmax(180px,240px)_1fr] md:gap-6"
        >
          {/* Left Navigation Pair */}
          <div className="hidden md:flex items-center gap-8 justify-self-start">
            {LEFT_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium uppercase tracking-[0.16em] text-[#F5E7C6]/85 transition-colors duration-300 hover:text-[#FF6D1F]"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Mobile brand handle */}
          <a
            href="#top"
            className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FF6D1F] md:text-center"
          >
            {PROFILE.handle}
          </a>

          {/* Right Navigation Pair */}
          <div className="hidden md:flex items-center gap-8 justify-self-end">
            {RIGHT_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium uppercase tracking-[0.16em] text-[#F5E7C6]/85 transition-colors duration-300 hover:text-[#FF6D1F]"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F5E7C6]/25 bg-[#181818] text-[#FAF3E1] transition-colors hover:border-[#FF6D1F] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </nav>

        {/* Mobile Nav Drawer (floating overlay for zero layout shift) */}
        {menuOpen && (
          <div
            id="mobile-nav-drawer"
            className="absolute left-5 right-5 top-full z-50 mt-2 flex flex-col gap-2 rounded-2xl border border-[#F5E7C6]/20 bg-[#181818]/98 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-md md:hidden"
          >
            {[...LEFT_LINKS, ...RIGHT_LINKS, { label: 'Contact', href: '#contact' }].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base font-semibold uppercase tracking-[0.12em] text-[#FAF3E1] hover:bg-[#FF6D1F]/10 hover:text-[#FF6D1F]"
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* Hero Centerpiece: Mobile stacks legible typography + portrait cleanly; Desktop frames massive 16.5vw heading behind arch */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-6 md:flex-row md:py-2">
        <div className="hero-stagger order-1 flex items-center justify-center md:order-2 md:absolute md:inset-0 md:z-20 md:px-4">
          <MagneticImage
            src={PROFILE.portraitSrc}
            alt={PROFILE.portraitAlt}
            className="h-[255px] w-[200px] sm:h-[310px] sm:w-[240px] md:h-[425px] md:w-[325px] lg:h-[450px] lg:w-[345px] shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
          />
        </div>

        <h1
          aria-label={PROFILE.name}
          className="hero-stagger pointer-events-none order-2 relative z-30 -mt-7 w-full select-none text-center font-black uppercase leading-[0.84] tracking-tight text-[#FAF3E1] text-[14vw] sm:text-[15vw] md:order-1 md:mt-0 md:z-10 md:text-[16.5vw]"
        >
          <span className="block">{PROFILE.firstName}</span>
          <span className="block text-[#F5E7C6]/90">{PROFILE.lastName}</span>
        </h1>
      </div>

      {/* Hero Footer: Pill Pulse CTA + Short Bio (max-w 280px) */}
      <div className="hero-stagger relative z-30 mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-6 px-5 pb-8 md:flex-row md:items-end md:px-12 md:pb-10">
        <div className="flex flex-wrap items-center gap-4">
          <PulseButton href="#work">Explore Work</PulseButton>
          <a
            href="#contact"
            className="rounded-full border border-[#F5E7C6]/25 px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#F5E7C6]/90 transition-colors duration-300 hover:border-[#FF6D1F] hover:text-[#FF6D1F]"
          >
            {PROFILE.roleLabel}
          </a>
        </div>

        <p className="max-w-[280px] text-sm font-light leading-relaxed text-[#F5E7C6]/85 md:text-right">
          {PROFILE.bio}
        </p>
      </div>
    </div>
  );
}
