import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './lib/gsap';
import { Preloader } from './components/Preloader';
import { MagneticCursor } from './components/MagneticCursor';
import { Navbar } from './components/Navbar';
import { JapaneseKissaHero } from './components/JapaneseKissaHero';
import { HeroSplit } from './components/HeroSplit';
import { RoastMarquee } from './components/RoastMarquee';
import { BentoShowcase } from './components/BentoShowcase';
import { PinnedPopGallery } from './components/PinnedPopGallery';
import { BrewDialInLab } from './components/BrewDialInLab';
import { OriginsAccordion } from './components/OriginsAccordion';
import { MenuSection, OrderSlipDrawer } from './components/MenuAndOrderDrawer';
import { Footer } from './components/Footer';
import { kissaAudio } from './audio/kissaAudio';

const STORAGE_KEY = 'kissa_order_slip_v1';

export function App() {
  const [introReady, setIntroReady] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [slipOpen, setSlipOpen] = useState(false);
  const [slipItems, setSlipItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slipItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [slipItems]);

  // Seamless studio-grade momentum scrolling synchronized with GSAP ScrollTrigger
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      anchors: true,
    });

    window.__kissaLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      if (window.__kissaLenis === lenis) {
        delete window.__kissaLenis;
      }
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleToggleAudio = () => {
    const next = kissaAudio.setEnabled(!audioOn);
    setAudioOn(next);
  };

  const handleAddItem = (item) => {
    setSlipItems((prev) => {
      const existing = prev.find((row) => row.id === item.id);
      if (existing) {
        return prev.map((row) =>
          row.id === item.id ? { ...row, qty: row.qty + 1 } : row
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setToast(`Added ${item.name} to Order Slip`);
  };

  const handleMintCustomTicket = (ticket) => {
    handleAddItem(ticket);
    setSlipOpen(true);
  };

  const handleUpdateQty = (id, delta) => {
    setSlipItems((prev) =>
      prev
        .map((row) => (row.id === id ? { ...row, qty: row.qty + delta } : row))
        .filter((row) => row.qty > 0)
    );
  };

  const totalCount = slipItems.reduce((sum, row) => sum + row.qty, 0);

  return (
    <div className="min-h-[100dvh] bg-[#F2EFE9] text-[#141311]">
      <Preloader onComplete={() => setIntroReady(true)} />
      <MagneticCursor />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#141311] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:tracking-widest focus:text-[#F2EFE9]"
      >
        Skip to content
      </a>

      <Navbar
        audioOn={audioOn}
        onToggleAudio={handleToggleAudio}
        slipCount={totalCount}
        onOpenSlip={() => setSlipOpen(true)}
      />

      <main id="main-content" className="w-full max-w-full overflow-x-clip">
        <JapaneseKissaHero introReady={introReady} />
        <HeroSplit introReady={introReady} />
        <RoastMarquee />
        <BentoShowcase />
        <PinnedPopGallery />
        <BrewDialInLab onMintCustomTicket={handleMintCustomTicket} />
        <OriginsAccordion />
        <MenuSection onAddItem={handleAddItem} />
      </main>

      <Footer />

      <OrderSlipDrawer
        isOpen={slipOpen}
        onClose={() => setSlipOpen(false)}
        items={slipItems}
        onUpdateQty={handleUpdateQty}
        onClear={() => setSlipItems([])}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full border border-[#141311]/15 bg-[#141311] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#F2EFE9] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
