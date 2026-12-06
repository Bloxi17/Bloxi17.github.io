import { useState } from 'react';
import { ArrowUpRight, Calendar, Check, MapPin } from 'lucide-react';
import { CAFE_META } from '../data/cafeData';
import { kissaAudio } from '../audio/kissaAudio';

export function Footer() {
  const [modalOpen, setModalOpen] = useState(false);
  const [reserved, setReserved] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [seatTime, setSeatTime] = useState('10:30');

  const handleSubmit = (e) => {
    e.preventDefault();
    kissaAudio.playTicketChime();
    setReserved(true);
  };

  return (
    <footer className="border-t border-[#141311]/15 bg-[#141311] py-24 text-[#F2EFE9] md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="tabular-telemetry text-xs font-bold uppercase tracking-[0.22em] text-[#9CC0A3]">
              {CAFE_META.district} · {CAFE_META.coordinates}
            </p>
            <h2 className="mt-4 max-w-4xl text-[clamp(2.4rem,5vw,4.75rem)] font-black tracking-[-0.03em] leading-[0.98]">
              Reserve a counter seat at Kissa Sora.
            </h2>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => {
                  kissaAudio.playCeramicTap();
                  setReserved(false);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#F2EFE9] px-7 py-4 text-xs font-black uppercase tracking-[0.18em] text-[#141311] transition-all duration-200 hover:bg-[#4D6B53] hover:text-[#F2EFE9] active:scale-95"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Book Omakase Counter</span>
              </button>

              <a
                href="../"
                onClick={() => kissaAudio.playCeramicTap()}
                className="inline-flex items-center gap-2 rounded-full border border-[#F2EFE9]/25 px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#F2EFE9] transition-colors hover:border-[#F2EFE9]"
              >
                <span>Back to Ainesh Portfolio</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="space-y-4 border-t border-[#F2EFE9]/12 pt-8 text-sm text-[#F2EFE9]/75 lg:col-span-5 lg:border-t-0 lg:pt-0">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B56738]" aria-hidden="true" />
              <div>
                <p className="font-bold text-[#F2EFE9]">{CAFE_META.address}</p>
                <p className="tabular-telemetry mt-1 text-xs text-[#F2EFE9]/55">
                  {CAFE_META.hours}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#F2EFE9]/50">
              Designed &amp; engineered by Ainesh Joel Hamilton (@Bloxi17) with React, Three.js, Lenis, GSAP ScrollTrigger &amp; Web Audio API.
            </p>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141311]/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Counter Seat Reservation"
        >
          <div className="w-full max-w-md rounded-[2rem] border border-[#141311]/15 bg-[#F2EFE9] p-7 text-[#141311] shadow-2xl">
            {reserved ? (
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#4D6B53] text-[#F2EFE9]">
                  <Check className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-2xl font-black tracking-tight">Counter Seat Held</h3>
                <p className="mt-2 text-sm text-[#141311]/75">
                  We have prepared your tasting place for {guestName || 'Guest'} at {seatTime}.
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="mt-6 w-full rounded-full bg-[#141311] py-3.5 text-xs font-black uppercase tracking-[0.18em] text-[#F2EFE9]"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h3 className="text-2xl font-black tracking-tight">Counter Seat Booking</h3>
                  <p className="mt-1 text-xs text-[#141311]/65">
                    Three-temperature flight &amp; custom pour-over session (45 min).
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="guest-name"
                    className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#141311]/75"
                  >
                    Guest Name
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Ainesh Hamilton"
                    className="mt-1.5 w-full rounded-xl border border-[#141311]/20 bg-white px-4 py-3 text-sm text-[#141311]"
                  />
                </div>

                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#141311]/75">
                    Session Time
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {['10:30', '14:00', '17:30'].map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => {
                          kissaAudio.playCeramicTap();
                          setSeatTime(time);
                        }}
                        className={`tabular-telemetry rounded-xl border py-2.5 text-xs font-bold ${
                          seatTime === time
                            ? 'border-[#141311] bg-[#141311] text-[#F2EFE9]'
                            : 'border-[#141311]/15 bg-[#EAE4D7]'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 rounded-full border border-[#141311]/20 py-3 text-xs font-bold uppercase tracking-[0.16em]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-full bg-[#4D6B53] py-3 text-xs font-black uppercase tracking-[0.18em] text-[#F2EFE9]"
                  >
                    Confirm Seat
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
