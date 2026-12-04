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
    <div ref={heroRef} className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#FAF8F5] text-[#3D1C02]">
      {/* Subtle warm parchment depth behind the portrait arch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[70vw] max-h-[680px] w-[70vw] max-w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7B3F00]/[0.07] blur-[110px]"
      />

      {/* Split Navigation */}
      <header className="relative z-40 w-full px-5 pt-5 md:px-12 md:pt-7">
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-[1440px] items-center justify-between md:grid md:grid-cols-[1fr_minmax(180px,240px)_1fr] md:gap-6"
        >
          {/* Left Navigation Pair */}
          <div className="hidden items-center gap-8 justify-self-start md:flex">
            {LEFT_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-semibold uppercase tracking-[0.16em] text-[#3D1C02]/85 transition-colors duration-300 hover:text-[#0047AB]"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Brand handle (active link state in Cobalt Blue) */}
          <a
            href="#top"
            className="text-xs font-bold uppercase tracking-[0.24em] text-[#0047AB] md:text-center"
          >
            {PROFILE.handle}
          </a>

          {/* Right Navigation Pair */}
          <div className="hidden items-center gap-8 justify-self-end md:flex">
            {RIGHT_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-semibold uppercase tracking-[0.16em] text-[#3D1C02]/85 transition-colors duration-300 hover:text-[#0047AB]"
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
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#7B3F00]/35 bg-[#FAF8F5] text-[#3D1C02] transition-colors hover:border-[#0047AB] hover:text-[#0047AB] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </nav>

        {/* Mobile Nav Drawer (floating overlay for zero layout shift) */}
        {menuOpen && (
          <div
            id="mobile-nav-drawer"
            className="absolute top-full right-5 left-5 z-50 mt-2 flex flex-col gap-2 rounded-2xl border border-[#7B3F00]/25 bg-[#FAF8F5]/98 p-4 shadow-[0_24px_60px_rgba(61,28,2,0.16)] backdrop-blur-md md:hidden"
          >
            {[...LEFT_LINKS, ...RIGHT_LINKS, { label: 'Contact', href: '#contact' }].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base font-semibold uppercase tracking-[0.12em] text-[#3D1C02] hover:bg-[#0047AB]/10 hover:text-[#0047AB]"
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* Hero Centerpiece */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-6 md:flex-row md:py-2">
        <div className="hero-stagger order-1 flex items-center justify-center md:absolute md:inset-0 md:z-20 md:order-2 md:px-4">
          <MagneticImage
            src={PROFILE.portraitSrc}
            alt={PROFILE.portraitAlt}
            className="h-[255px] w-[200px] shadow-[0_28px_72px_rgba(61,28,2,0.2)] sm:h-[310px] sm:w-[240px] md:h-[425px] md:w-[325px] lg:h-[450px] lg:w-[345px]"
          />
        </div>

        <h1
          aria-label={PROFILE.name}
          className="hero-stagger pointer-events-none relative z-30 order-2 -mt-7 w-full select-none text-center text-[14vw] font-black uppercase leading-[0.84] tracking-tight text-[#3D1C02] sm:text-[15vw] md:z-10 md:order-1 md:mt-0 md:text-[16.5vw]"
        >
          <span className="block">{PROFILE.firstName}</span>
          <span className="block text-[#7B3F00]/85">{PROFILE.lastName}</span>
        </h1>
      </div>

      {/* Hero Footer */}
      <div className="hero-stagger relative z-30 mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-6 px-5 pb-8 md:flex-row md:items-end md:px-12 md:pb-10">
        <div className="flex flex-wrap items-center gap-4">
          <PulseButton href="#work">Explore Work</PulseButton>
          <a
            href="#contact"
            className="rounded-full border border-[#7B3F00]/45 bg-[#FAF8F5] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#7B3F00] transition-colors duration-300 hover:border-[#0047AB] hover:text-[#0047AB]"
          >
            {PROFILE.roleLabel}
          </a>
        </div>

        <p className="max-w-[280px] text-sm font-normal leading-relaxed text-[#3D1C02]/85 md:text-right">
          {PROFILE.bio}
        </p>
      </div>
    </div>
  );
}
