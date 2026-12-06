import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Link2, RotateCcw, Sparkles } from 'lucide-react';
import { CULTIVARS, computeBrewTelemetry } from '../data/cafeData';
import { DripperScene } from '../three/DripperScene';
import { kissaAudio } from '../audio/kissaAudio';

function clamp(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function getInitialBrewState() {
  if (typeof window === 'undefined') {
    const first = CULTIVARS[0];
    return {
      cultivarId: first.id,
      grind: first.defaultGrind,
      temp: first.defaultTemp,
      ratio: first.defaultRatio,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const matched = CULTIVARS.find((c) => c.id === params.get('cultivar')) || CULTIVARS[0];
  return {
    cultivarId: matched.id,
    grind: clamp(params.get('grind'), 300, 950, matched.defaultGrind),
    temp: clamp(params.get('temp'), 74, 96, matched.defaultTemp),
    ratio: clamp(params.get('ratio'), 12, 18, matched.defaultRatio),
  };
}

function FlavorRadar({ radar, accentColor }) {
  const cx = 110;
  const cy = 110;
  const maxR = 64;

  const axes = [
    { key: 'acidity', label: 'ACIDITY', angle: -Math.PI / 2 },
    { key: 'sweetness', label: 'SWEET', angle: 0 },
    { key: 'body', label: 'BODY', angle: Math.PI / 2 },
    { key: 'umami', label: 'UMAMI', angle: Math.PI },
  ];

  const polygonPoints = axes
    .map((axis) => {
      const r = (radar[axis.key] / 100) * maxR;
      const x = cx + Math.cos(axis.angle) * r;
      const y = cy + Math.sin(axis.angle) * r;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox="0 0 220 220"
      className="h-44 w-44 shrink-0"
      role="img"
      aria-label={`Flavor radar: Acidity ${radar.acidity}, Sweetness ${radar.sweetness}, Body ${radar.body}, Umami ${radar.umami}`}
    >
      {[0.33, 0.66, 1].map((ring) => (
        <circle
          key={ring}
          cx={cx}
          cy={cy}
          r={maxR * ring}
          fill="none"
          stroke="rgba(242,239,233,0.16)"
          strokeDasharray={ring < 1 ? '3 3' : undefined}
        />
      ))}
      <line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke="rgba(242,239,233,0.16)" />
      <line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke="rgba(242,239,233,0.16)" />

      <polygon
        points={polygonPoints}
        fill={accentColor}
        fillOpacity="0.34"
        stroke={accentColor}
        strokeWidth="2.2"
        className="transition-all duration-300"
      />

      {axes.map((axis) => {
        const lx = cx + Math.cos(axis.angle) * (maxR + 18);
        const ly = cy + Math.sin(axis.angle) * (maxR + 16);
        return (
          <text
            key={axis.key}
            x={lx}
            y={ly}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-[#F2EFE9]/75 text-[8.5px] font-bold tracking-[0.14em]"
          >
            {axis.label}
          </text>
        );
      })}
    </svg>
  );
}

export function BrewDialInLab({ onMintCustomTicket }) {
  const initial = useMemo(() => getInitialBrewState(), []);
  const [selectedId, setSelectedId] = useState(initial.cultivarId);
  const [grind, setGrind] = useState(initial.grind);
  const [temp, setTemp] = useState(initial.temp);
  const [ratio, setRatio] = useState(initial.ratio);
  const [copiedLink, setCopiedLink] = useState(false);
  const userTouchedRef = useRef(false);

  const activeCultivar = useMemo(
    () => CULTIVARS.find((c) => c.id === selectedId) || CULTIVARS[0],
    [selectedId]
  );

  const canvasRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new DripperScene(canvas, { reducedMotion });
    scene.setParams({
      liquidColor: activeCultivar.liquidColor,
      bedColor: activeCultivar.bedColor,
      temp,
      grind,
      ratio,
      explode: 0.12,
    });
    sceneRef.current = scene;

    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
    // Mount once for continuous smooth WebGL state interpolation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!sceneRef.current) return;
    sceneRef.current.setParams({
      liquidColor: activeCultivar.liquidColor,
      bedColor: activeCultivar.bedColor,
      temp,
      grind,
      ratio,
    });

    if (userTouchedRef.current && typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      params.set('cultivar', activeCultivar.id);
      params.set('grind', String(grind));
      params.set('temp', String(temp));
      params.set('ratio', String(ratio));
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}?${params.toString()}${window.location.hash}`
      );
    }
  }, [activeCultivar, grind, temp, ratio]);

  const telemetry = useMemo(
    () => computeBrewTelemetry(activeCultivar, grind, temp, ratio),
    [activeCultivar, grind, temp, ratio]
  );

  const selectCultivar = (cultivar) => {
    userTouchedRef.current = true;
    kissaAudio.playCeramicTap();
    setSelectedId(cultivar.id);
    setGrind(cultivar.defaultGrind);
    setTemp(cultivar.defaultTemp);
    setRatio(cultivar.defaultRatio);
  };

  const resetDefaults = () => {
    userTouchedRef.current = true;
    kissaAudio.playCeramicTap();
    setGrind(activeCultivar.defaultGrind);
    setTemp(activeCultivar.defaultTemp);
    setRatio(activeCultivar.defaultRatio);
  };

  const handleCopyRecipeLink = async () => {
    kissaAudio.playCeramicTap();
    const url = new URL(window.location.href);
    url.searchParams.set('cultivar', activeCultivar.id);
    url.searchParams.set('grind', String(grind));
    url.searchParams.set('temp', String(temp));
    url.searchParams.set('ratio', String(ratio));
    url.hash = 'brew-lab';
    window.history.replaceState(null, '', url.toString());
    try {
      await navigator.clipboard.writeText(url.toString());
    } catch {
      // Clipboard may be restricted in headless contexts
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleMint = () => {
    kissaAudio.playTicketChime();
    onMintCustomTicket({
      id: `custom-${activeCultivar.id}-${grind}-${temp}-${ratio}`,
      name: `Custom ${activeCultivar.name}`,
      category: 'Custom Dial-In Ticket',
      price: activeCultivar.price,
      temp: `${temp}°C`,
      notes: `${grind}μm · 1:${ratio} · ${telemetry.extractionYield}% EY`,
      customRecipe: {
        grind,
        temp,
        ratio,
        extractionYield: telemetry.extractionYield,
        tds: telemetry.tds,
      },
    });
  };

  const handlePointerDown = (e) => {
    sceneRef.current?.startDrag(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!sceneRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    sceneRef.current.setPointer(nx, ny);
    sceneRef.current.moveDrag(e.clientX, e.clientY);
  };

  const handlePointerLeaveOrUp = () => {
    if (!sceneRef.current) return;
    sceneRef.current.endDrag();
    sceneRef.current.setPointer(0, 0);
  };

  return (
    <section id="brew-lab" className="relative py-28 md:py-44">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <h2 className="text-[clamp(2.3rem,4.5vw,4.35rem)] font-black tracking-[-0.03em] leading-[1.02] text-[#141311]">
              Dial in your extraction before we pour.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#141311]/75">
              Adjust micron grind, water temperature, and dose ratio below. Watch the 3D dripper flow, droplet pace, and sensory balance update live—then share the URL or mint your custom ticket straight to the bar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyRecipeLink}
              className="inline-flex items-center gap-2 rounded-full border border-[#141311]/20 bg-[#F2EFE9] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#141311] transition-colors hover:border-[#4D6B53] hover:text-[#4D6B53] active:scale-95"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 text-[#4D6B53]" aria-hidden="true" />
              ) : (
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copiedLink ? 'Recipe Copied' : 'Share Recipe URL'}</span>
            </button>

            <button
              type="button"
              onClick={resetDefaults}
              className="inline-flex items-center gap-2 rounded-full border border-[#141311]/20 bg-[#EAE4D7] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#141311] transition-colors hover:border-[#141311] active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Barista Spec</span>
            </button>
          </div>
        </div>

        {/* Interactive Lab Frame */}
        <div className="grid grid-cols-1 gap-6 rounded-[2.25rem] border border-[#141311]/15 bg-[#141311] p-5 text-[#F2EFE9] shadow-[0_32px_80px_rgba(20,19,17,0.18)] md:p-8 lg:grid-cols-12 lg:gap-8">
          {/* Left: Live Drag-to-Orbit 3D Vessel Stage + Cultivar Selector */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-5">
            <div
              data-cursor="DRAG 3D"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerLeaveOrUp}
              onPointerLeave={handlePointerLeaveOrUp}
              onDoubleClick={() => {
                kissaAudio.playCeramicTap();
                sceneRef.current?.resetOrbit();
              }}
              className="relative h-[320px] w-full overflow-hidden rounded-[1.75rem] border border-[#F2EFE9]/12 bg-gradient-to-b from-[#23201B] via-[#191714] to-[#141311] sm:h-[380px]"
            >
              <canvas
                ref={canvasRef}
                aria-label="Live 3D extraction vessel reflecting current cultivar and temperature. Drag to rotate."
                className="block h-full w-full select-none"
              />
              <div className="pointer-events-none absolute top-4 right-4 left-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-[#F2EFE9]/65">
                <span>{activeCultivar.origin}</span>
                <span className="tabular-telemetry text-[#E8C594]">
                  {telemetry.brewSeconds}S DRAW
                </span>
              </div>
              <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex flex-wrap gap-2">
                {activeCultivar.baseNotes.map((note) => (
                  <span
                    key={note}
                    className="rounded-full border border-[#F2EFE9]/15 bg-[#141311]/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F2EFE9]/85 backdrop-blur-sm"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {CULTIVARS.map((cultivar) => {
                const selected = cultivar.id === activeCultivar.id;
                return (
                  <button
                    key={cultivar.id}
                    type="button"
                    onClick={() => selectCultivar(cultivar)}
                    className={`rounded-2xl border p-3.5 text-left transition-all duration-200 active:scale-98 ${
                      selected
                        ? 'border-[#4D6B53] bg-[#4D6B53]/25 text-[#F2EFE9]'
                        : 'border-[#F2EFE9]/12 bg-[#F2EFE9]/[0.04] text-[#F2EFE9]/75 hover:border-[#F2EFE9]/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold tracking-tight">{cultivar.name}</span>
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: cultivar.liquidColor }}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[#F2EFE9]/55">
                      {cultivar.process}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Physics Sliders + Telemetry + Sensory Radar + Mint Ticket */}
          <div className="flex flex-col justify-between gap-7 rounded-[1.75rem] border border-[#F2EFE9]/10 bg-[#1B1916] p-6 md:p-8 lg:col-span-7">
            <div className="space-y-6">
              {/* Slider 1: Grind Size */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <label
                    htmlFor="slider-grind"
                    className="text-xs font-bold uppercase tracking-[0.18em] text-[#F2EFE9]/80"
                  >
                    Burr Grind Setting
                  </label>
                  <span className="tabular-telemetry text-sm font-bold text-[#E8C594]">
                    {grind} μm
                  </span>
                </div>
                <input
                  id="slider-grind"
                  type="range"
                  min={300}
                  max={950}
                  step={10}
                  value={grind}
                  onChange={(e) => {
                    userTouchedRef.current = true;
                    kissaAudio.playDialTick();
                    setGrind(Number(e.target.value));
                  }}
                  className="kissa-slider w-full bg-[#F2EFE9]/20"
                />
                <div className="mt-1.5 flex justify-between text-[10px] tracking-[0.14em] text-[#F2EFE9]/45">
                  <span>300 μm Stone Powder</span>
                  <span>620 μm Filter</span>
                  <span>950 μm Coarse</span>
                </div>
              </div>

              {/* Slider 2: Water Temperature */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <label
                    htmlFor="slider-temp"
                    className="text-xs font-bold uppercase tracking-[0.18em] text-[#F2EFE9]/80"
                  >
                    Kettle Water Temperature
                  </label>
                  <span className="tabular-telemetry text-sm font-bold text-[#E8C594]">
                    {temp}.0 °C
                  </span>
                </div>
                <input
                  id="slider-temp"
                  type="range"
                  min={74}
                  max={96}
                  step={1}
                  value={temp}
                  onChange={(e) => {
                    userTouchedRef.current = true;
                    kissaAudio.playDialTick();
                    setTemp(Number(e.target.value));
                  }}
                  className="kissa-slider w-full bg-[#F2EFE9]/20"
                />
                <div className="mt-1.5 flex justify-between text-[10px] uppercase tracking-[0.16em] text-[#F2EFE9]/45">
                  <span>74°C Matcha Umami</span>
                  <span>88°C Dark Roast</span>
                  <span>96°C High Clarity</span>
                </div>
              </div>

              {/* Slider 3: Brew Ratio */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <label
                    htmlFor="slider-ratio"
                    className="text-xs font-bold uppercase tracking-[0.18em] text-[#F2EFE9]/80"
                  >
                    Dose to Water Ratio
                  </label>
                  <span className="tabular-telemetry text-sm font-bold text-[#E8C594]">
                    1 : {ratio.toFixed(1)}
                  </span>
                </div>
                <input
                  id="slider-ratio"
                  type="range"
                  min={12}
                  max={18}
                  step={0.5}
                  value={ratio}
                  onChange={(e) => {
                    userTouchedRef.current = true;
                    kissaAudio.playDialTick();
                    setRatio(Number(e.target.value));
                  }}
                  className="kissa-slider w-full bg-[#F2EFE9]/20"
                />
                <div className="mt-1.5 flex justify-between text-[10px] uppercase tracking-[0.16em] text-[#F2EFE9]/45">
                  <span>1:12 Syrupy</span>
                  <span>1:15.5 Balanced</span>
                  <span>1:18 Tea-Like</span>
                </div>
              </div>
            </div>

            {/* Live Telemetry + Flavor Radar */}
            <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-[#F2EFE9]/10 bg-[#141311] p-5 sm:flex-row">
              <FlavorRadar
                radar={telemetry.radar}
                accentColor={activeCultivar.id === 'uji-samidori' ? '#6B9673' : '#D48A5A'}
              />

              <div className="flex-1 space-y-4 w-full">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#F2EFE9]/[0.03] p-3">
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#F2EFE9]/55">
                      Extraction Yield
                    </span>
                    <span className="tabular-telemetry mt-1 block text-2xl font-black text-[#F2EFE9]">
                      {telemetry.extractionYield}%
                    </span>
                  </div>
                  <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#F2EFE9]/[0.03] p-3">
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#F2EFE9]/55">
                      Refractometer TDS
                    </span>
                    <span className="tabular-telemetry mt-1 block text-2xl font-black text-[#F2EFE9]">
                      {telemetry.tds}%
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-[#4D6B53]/40 bg-[#4D6B53]/15 px-3.5 py-2.5">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#9CC0A3]">
                    Sensory Telemetry Verdict
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold text-[#F2EFE9]">
                    {telemetry.verdict}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleMint}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#F2EFE9] px-6 py-3.5 text-xs font-black uppercase tracking-[0.18em] text-[#141311] transition-all duration-200 hover:bg-[#4D6B53] hover:text-[#F2EFE9] active:scale-97"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Mint Drink Ticket (${activeCultivar.price.toFixed(2)})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
