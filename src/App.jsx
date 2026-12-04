import { NavbarHero } from './components/NavbarHero';
import { TripleMarquee } from './components/TripleMarquee';
import { AboutFloating } from './components/AboutFloating';
import { ServicesSection } from './components/ServicesSection';
import { StickyProjectGallery } from './components/StickyProjectGallery';
import { Footer } from './components/Footer';

export function App() {
  return (
    <div id="top" className="min-h-[100dvh] bg-[#222222] text-[#FAF3E1]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#FF6D1F] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:tracking-widest focus:text-[#222222]"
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
