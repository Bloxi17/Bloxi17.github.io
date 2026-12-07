import { useEffect, useState } from 'react';
import { ArrowUpLeft, Receipt, Volume2, VolumeX } from 'lucide-react';
import { kissaAudio } from '../audio/kissaAudio';

const NAV_LINKS = [
  { id: 'vessel', label: 'Vessel', href: '#vessel' },
  { id: 'craft', label: 'Craft', href: '#craft' },
  { id: 'ritual', label: 'Ritual', href: '#ritual' },
  { id: 'brew-lab', label: 'Brew Lab', href: '#brew-lab' },
  { id: 'origins', label: 'Origins', href: '#origins' },
  { id: 'menu', label: 'Menu', href: '#menu' },
];

export function Navbar({ audioOn, onToggleAudio, slipCount, onOpenSlip }) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (sections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-38% 0px -48% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = () => {
    kissaAudio.playCeramicTap();
  };

  return (
    <header className="fixed top-4 right-0 left-0 z-40 px-4 md:px-8">
      <nav
        aria-label="Primary navigation"
        className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 overflow-hidden rounded-full border border-[#141311]/12 bg-[#F2EFE9]/84 px-4 py-2.5 shadow-[0_12px_36px_rgba(20,19,17,0.08)] backdrop-blur-md md:px-6"
      >
        <div className="flex items-center gap-3">
          <a
            href="../"
            onClick={handleNavClick}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#141311]/15 bg-[#EAE4D7]/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#141311] transition-transform duration-200 hover:-translate-y-0.5 active:scale-95"
            title="Return to Ainesh Portfolio"
          >
            <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Portfolio</span>
          </a>
          <a
            href="#top"
            onClick={handleNavClick}
            className="flex items-baseline gap-2 text-sm font-black uppercase tracking-[0.18em] text-[#141311]"
          >
            <span>KISSA SORA</span>
            <span className="hidden text-xs font-medium text-[#4D6B53] lg:inline">喫茶 空</span>
          </a>
        </div>

        <div className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={handleNavClick}
                className={`relative py-1 text-xs font-bold uppercase tracking-[0.18em] transition-colors duration-200 ${
                  isActive ? 'text-[#4D6B53]' : 'text-[#141311]/75 hover:text-[#4D6B53]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-[#4D6B53] transition-transform duration-300 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleAudio}
            aria-pressed={audioOn}
            aria-label={audioOn ? 'Mute tactile cafe sound' : 'Enable tactile cafe sound'}
            className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-all duration-200 active:scale-95 ${
              audioOn
                ? 'border-[#4D6B53] bg-[#4D6B53] text-[#F2EFE9]'
                : 'border-[#141311]/15 bg-[#EAE4D7]/75 text-[#141311] hover:border-[#141311]/35'
            }`}
          >
            {audioOn ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{audioOn ? 'Sound On' : 'Sound Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              kissaAudio.playCeramicTap();
              onOpenSlip();
            }}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-[#141311] px-4 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F2EFE9] transition-transform duration-200 hover:bg-[#4D6B53] active:scale-95"
          >
            <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Slip</span>
            <span className="tabular-telemetry inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F2EFE9] px-1.5 text-[10px] font-bold text-[#141311]">
              {slipCount}
            </span>
          </button>
        </div>

        {/* Scroll Progress Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 bottom-0 left-6 h-[2px] overflow-hidden rounded-full bg-[#141311]/8"
        >
          <div
            className="h-full w-full origin-left bg-gradient-to-r from-[#4D6B53] via-[#B56738] to-[#141311]"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </nav>
    </header>
  );
}
