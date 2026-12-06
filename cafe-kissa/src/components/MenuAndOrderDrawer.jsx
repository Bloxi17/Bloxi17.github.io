import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Minus, Plus, Printer, Trash2, X } from 'lucide-react';
import { gsap, useGSAP } from '../lib/gsap';
import { MENU_CATEGORIES, MENU_ITEMS } from '../data/cafeData';
import { EditorialImage } from './EditorialImage';
import { kissaAudio } from '../audio/kissaAudio';

export function MenuSection({ onAddItem }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [hoveredItem, setHoveredItem] = useState(null);
  const gridRef = useRef(null);
  const previewRef = useRef(null);
  const xToRef = useRef(null);
  const yToRef = useRef(null);

  const visibleItems = useMemo(() => {
    if (activeCategory === 'All') return MENU_ITEMS;
    return MENU_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return undefined;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return undefined;

    xToRef.current = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3.out' });
    yToRef.current = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3.out' });
    return undefined;
  }, []);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('.menu-pop-card', {
        y: 20,
        scale: 0.94,
        opacity: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: gridRef, dependencies: [activeCategory] }
  );

  const handleRowMove = (e) => {
    if (!xToRef.current || !yToRef.current) return;
    xToRef.current(e.clientX + 26);
    yToRef.current(e.clientY - 120);
  };

  return (
    <section id="menu" className="relative border-t border-[#141311]/12 bg-[#EAE4D7]/45 py-28 md:py-44">
      {/* Origin-Aware Floating Desktop Pop-Up Preview */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-30 hidden w-56 overflow-hidden rounded-3xl border border-[#141311]/18 bg-[#F2EFE9] p-2 shadow-[0_24px_60px_rgba(20,19,17,0.22)] transition-opacity duration-200 lg:block ${
          hoveredItem ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {hoveredItem && (
          <div>
            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#EAE4D7]">
              <EditorialImage
                src={hoveredItem.image}
                alt={hoveredItem.alt}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-2 flex items-center justify-between px-1.5 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#141311]">
              <span className="truncate">{hoveredItem.category}</span>
              <span className="tabular-telemetry text-[#4D6B53]">{hoveredItem.temp}</span>
            </div>
          </div>
        )}
      </div>

      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h2 className="max-w-3xl text-[clamp(2.25rem,4.5vw,4.25rem)] font-black tracking-[-0.03em] leading-[1.02] text-[#141311]">
              Today&apos;s tasting bar &amp; seasonal bake.
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
            {MENU_CATEGORIES.map((category) => {
              const selected = category === activeCategory;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    kissaAudio.playCeramicTap();
                    setActiveCategory(category);
                  }}
                  className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] transition-all duration-200 active:scale-95 ${
                    selected
                      ? 'bg-[#141311] text-[#F2EFE9]'
                      : 'border border-[#141311]/15 bg-[#F2EFE9] text-[#141311]/80 hover:border-[#141311]/45'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Menu Grid */}
        <div ref={gridRef} className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleItems.map((item) => {
            const isHovered = hoveredItem?.id === item.id;
            return (
              <article
                key={item.id}
                data-cursor="ADD"
                onMouseEnter={() => setHoveredItem(item)}
                onMouseMove={handleRowMove}
                onMouseLeave={() => setHoveredItem(null)}
                className="menu-pop-card group relative flex items-center justify-between gap-4 rounded-[1.75rem] border border-[#141311]/14 bg-[#F2EFE9] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#4D6B53]/60 hover:shadow-[0_18px_40px_rgba(20,19,17,0.08)] sm:p-5"
              >
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#141311]/10 bg-[#EAE4D7] sm:h-24 sm:w-24">
                    <EditorialImage
                      src={item.image}
                      alt={item.alt}
                      className={`h-full w-full object-cover transition-transform duration-500 ease-out ${
                        isHovered ? 'scale-110' : 'scale-100'
                      }`}
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#4D6B53]">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-telemetry">{item.temp}</span>
                    </div>
                    <h3 className="mt-1 text-lg font-black tracking-tight text-[#141311] sm:text-xl">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#141311]/70">
                      {item.notes}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="tabular-telemetry text-base font-black text-[#141311]">
                    ${item.price.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      kissaAudio.playCeramicTap();
                      onAddItem(item);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#141311] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F2EFE9] transition-colors duration-200 hover:bg-[#4D6B53] active:scale-95"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function OrderSlipDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onClear,
}) {
  const [seating, setSeating] = useState('Counter Seat 02');
  const [printedTicket, setPrintedTicket] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setPrintedTicket(null);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const subtotal = items.reduce((acc, row) => acc + row.price * row.qty, 0);
  const serviceFee = subtotal > 0 ? subtotal * 0.08 : 0;
  const total = subtotal + serviceFee;

  const handlePrint = () => {
    if (items.length === 0) return;
    kissaAudio.playTicketChime();
    setPrintedTicket({
      code: `KS-${Math.floor(1000 + Math.random() * 9000)}`,
      seating,
      total,
    });
    onClear();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end transition-all duration-300 ${
        isOpen
          ? 'pointer-events-auto bg-[#141311]/45 backdrop-blur-xs opacity-100'
          : 'pointer-events-none bg-[#141311]/0 opacity-0'
      }`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-label="Thermal Order Slip"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setPrintedTicket(null);
          onClose();
        }
      }}
    >
      <div
        className={`flex h-full w-full max-w-md flex-col justify-between bg-[#FAF8F3] p-6 text-[#141311] shadow-2xl transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-dashed border-[#141311]/25 pb-4">
          <div>
            <span className="tabular-telemetry text-[10px] font-bold uppercase tracking-[0.22em] text-[#4D6B53]">
              KISSA SORA · NAKAGYO BAR
            </span>
            <h2 className="mt-1 text-2xl font-black tracking-tight">Thermal Order Slip</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              kissaAudio.playCeramicTap();
              setPrintedTicket(null);
              onClose();
            }}
            aria-label="Close order slip"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#141311]/15 transition-colors hover:bg-[#141311] hover:text-[#F2EFE9]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Receipt Body */}
        <div className="my-5 flex-1 space-y-4 overflow-y-auto pr-1">
          {printedTicket ? (
            <div className="rounded-2xl border border-[#4D6B53]/35 bg-[#4D6B53]/10 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#4D6B53] text-[#F2EFE9]">
                <Check className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="tabular-telemetry mt-4 text-xs font-bold uppercase tracking-[0.22em] text-[#4D6B53]">
                TICKET SENT TO BREW COUNTER
              </p>
              <h3 className="tabular-telemetry mt-1 text-3xl font-black text-[#141311]">
                {printedTicket.code}
              </h3>
              <p className="mt-2 text-sm text-[#141311]/75">
                Prepared for {printedTicket.seating} · Total ${printedTicket.total.toFixed(2)}
              </p>
              <button
                type="button"
                onClick={() => setPrintedTicket(null)}
                className="mt-6 rounded-full border border-[#141311]/20 px-5 py-2 text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#141311] hover:text-[#F2EFE9]"
              >
                Start Another Slip
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#141311]/20 p-8 text-center">
              <p className="text-sm font-semibold text-[#141311]/70">
                Your tasting slip is empty.
              </p>
              <p className="mt-1 text-xs text-[#141311]/50">
                Mint a custom recipe in the Brew Lab or add any drink from the Tasting Menu.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 border-b border-dashed border-[#141311]/15 pb-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#141311]">{item.name}</p>
                  <p className="tabular-telemetry mt-0.5 text-[11px] text-[#141311]/60">
                    {item.notes}
                  </p>
                  <span className="tabular-telemetry mt-1 inline-block text-xs font-bold text-[#4D6B53]">
                    ${(item.price * item.qty).toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.name}`}
                    onClick={() => {
                      kissaAudio.playCeramicTap();
                      onUpdateQty(item.id, -1);
                    }}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#141311]/20 hover:bg-[#141311] hover:text-[#F2EFE9]"
                  >
                    <Minus className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <span className="tabular-telemetry w-6 text-center text-xs font-bold">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.name}`}
                    onClick={() => {
                      kissaAudio.playCeramicTap();
                      onUpdateQty(item.id, 1);
                    }}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#141311]/20 hover:bg-[#141311] hover:text-[#F2EFE9]"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Receipt Footer */}
        <div className="space-y-4 border-t border-dashed border-[#141311]/25 pt-4">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#141311]/55">
              Service Destination
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {['Counter Seat 02', 'Cedar Patio', 'Takeaway'].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    kissaAudio.playCeramicTap();
                    setSeating(option);
                  }}
                  className={`rounded-xl border px-2 py-2 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors ${
                    seating === option
                      ? 'border-[#141311] bg-[#141311] text-[#F2EFE9]'
                      : 'border-[#141311]/15 bg-[#EAE4D7]/50 text-[#141311]'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-[#141311]/70">
              <span>Subtotal</span>
              <span className="tabular-telemetry">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#141311]/70">
              <span>Kyoto Craft Service (8%)</span>
              <span className="tabular-telemetry">${serviceFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-1 text-base font-black text-[#141311]">
              <span>Total Due</span>
              <span className="tabular-telemetry">${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  kissaAudio.playCeramicTap();
                  onClear();
                }}
                aria-label="Clear order slip"
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#141311]/20 text-[#141311] hover:bg-[#141311] hover:text-[#F2EFE9]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              disabled={items.length === 0}
              onClick={handlePrint}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#141311] px-6 text-xs font-black uppercase tracking-[0.18em] text-[#F2EFE9] transition-colors hover:bg-[#4D6B53] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print Thermal Ticket</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
