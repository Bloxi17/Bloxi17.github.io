import { NavbarHero } from './components/NavbarHero';
import { TripleMarquee } from './components/TripleMarquee';
import { AboutFloating } from './components/AboutFloating';
import { ServicesSection } from './components/ServicesSection';
import { StickyProjectGallery } from './components/StickyProjectGallery';
import { Footer } from './components/Footer';
import { SpiderCursor } from './components/SpiderCursor';

export function App() {
  return (
    <div id="top" className="min-h-[100dvh] bg-[#FAF8F5] text-[#3D1C02]">
      <SpiderCursor />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#0047AB] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:tracking-widest focus:text-[#FAF8F5]"
      >
        Skip to content
      </a>

      <NavbarHero />

      <main id="main-content">
        <TripleMarquee />
        <AboutFloating />
        <ServicesSection />
        <StickyProjectGallery />
      </main>

      <Footer />
    </div>
  );
}

export default App;
