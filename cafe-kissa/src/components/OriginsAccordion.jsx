import { useState } from 'react';
import { ORIGINS_ACCORDION } from '../data/cafeData';
import { EditorialImage } from './EditorialImage';
import { kissaAudio } from '../audio/kissaAudio';

export function OriginsAccordion() {
  const [activeId, setActiveId] = useState(ORIGINS_ACCORDION[0].id);

  return (
    <section id="origins" className="relative border-t border-[#141311]/12 py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="mb-12 flex flex-col justify-between gap-4 md:mb-16 md:flex-row md:items-end">
          <h2 className="max-w-4xl text-[clamp(2.2rem,4.4vw,4.15rem)] font-black tracking-[-0.03em] leading-[1.02] text-[#141311]">
            Direct harvest micro-lots from four volcanic ridges.
          </h2>
          <p className="max-w-xs text-sm text-[#141311]/70">
            Hover or focus any slice to inspect elevation coordinates and harvest preparation.
          </p>
        </div>

        {/* Horizontal Accordion Slices */}
        <div className="flex flex-col gap-3 md:h-[500px] md:flex-row md:gap-4">
          {ORIGINS_ACCORDION.map((origin) => {
            const isActive = origin.id === activeId;
            return (
              <article
                key={origin.id}
                tabIndex={0}
                data-cursor="EXPAND"
                onMouseEnter={() => setActiveId(origin.id)}
                onFocus={() => setActiveId(origin.id)}
                onClick={() => {
                  kissaAudio.playCeramicTap();
                  setActiveId(origin.id);
                }}
                className={`group relative cursor-pointer overflow-hidden rounded-[2rem] border border-[#141311]/15 bg-[#141311] text-[#F2EFE9] transition-[flex] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive ? 'min-h-[340px] md:flex-[3.4]' : 'min-h-[110px] md:flex-1'
                }`}
              >
                <EditorialImage
                  src={origin.image}
                  alt={origin.alt}
                  tone="dark"
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                    isActive
                      ? 'scale-105 opacity-60'
                      : 'scale-100 opacity-35 grayscale'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#141311] via-[#141311]/45 to-transparent"
                />

                <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-7">
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-telemetry rounded-full border border-[#F2EFE9]/25 bg-[#141311]/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E8C594] backdrop-blur-sm">
                      {origin.elevation}
                    </span>
                    {isActive && (
                      <span className="tabular-telemetry hidden text-[10px] uppercase tracking-[0.18em] text-[#F2EFE9]/75 sm:inline">
                        {origin.coordinates}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9CC0A3]">
                      {origin.country}
                    </p>
                    <h3 className="mt-1 text-2xl font-black tracking-tight md:text-3xl">
                      {origin.region}
                    </h3>
                    <p
                      className={`mt-2.5 max-w-md text-sm leading-relaxed text-[#F2EFE9]/85 transition-opacity duration-500 ${
                        isActive ? 'opacity-100' : 'hidden md:block md:opacity-0'
                      }`}
                    >
                      {origin.summary}
                    </p>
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
