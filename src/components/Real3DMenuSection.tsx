import { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  Minus,
  Pause,
  Play,
  Plus,
  Rotate3d,
} from 'lucide-react';
import {
  CRUST_OPTIONS,
  EXTRA_TOPPINGS,
  PIZZAS,
  type CrustId,
  type ExtraToppingId,
  type PizzaId,
  type PizzaSpec,
} from '../data/pizzas';
import { MenuPizzaCanvas } from '../three/MenuPizzaCanvas';
import type { MenuViewMode } from '../three/PizzaModel';

export interface CartItem {
  key: string;
  pizza: PizzaSpec;
  crustName: string;
  size: '12"' | '16"';
  extras: ExtraToppingId[];
  unitPrice: number;
  quantity: number;
}

interface Real3DMenuSectionProps {
  onAddToCart: (item: Omit<CartItem, 'quantity'>) => void;
}

export function Real3DMenuSection({ onAddToCart }: Real3DMenuSectionProps) {
  const [selectedId, setSelectedId] = useState<PizzaId>('margherita');
  const [crustId, setCrustId] = useState<CrustId>('neapolitan');
  const [size, setSize] = useState<'12"' | '16"'>('12"');
  const [extras, setExtras] = useState<ExtraToppingId[]>([]);
  const [viewMode, setViewMode] = useState<MenuViewMode>('whole');
  const [autoSpin, setAutoSpin] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<'angle' | 'top'>('angle');
  const [zoomScale, setZoomScale] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const selectedPizza = useMemo(
    () => PIZZAS.find((p) => p.id === selectedId) ?? PIZZAS[0],
    [selectedId]
  );

  const selectedCrust = useMemo(
    () => CRUST_OPTIONS.find((c) => c.id === crustId) ?? CRUST_OPTIONS[0],
    [crustId]
  );

  const sizePriceDelta = size === '16"' ? 6 : 0;
  const extrasTotal = useMemo(
    () =>
      extras.reduce((sum, id) => {
        const match = EXTRA_TOPPINGS.find((t) => t.id === id);
        return sum + (match?.price ?? 0);
      }, 0),
    [extras]
  );

  const totalPrice =
    selectedPizza.price + selectedCrust.priceDelta + sizePriceDelta + extrasTotal;

  const toggleExtra = (id: ExtraToppingId) => {
    setExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectPizza = (id: PizzaId) => {
    setSelectedId(id);
    setExtras([]);
  };

  const handleAdd = () => {
    const key = `${selectedPizza.id}-${selectedCrust.id}-${size}-${[...extras]
      .sort()
      .join(',')}`;
    onAddToCart({
      key,
      pizza: selectedPizza,
      crustName: selectedCrust.name,
      size,
      extras: [...extras],
      unitPrice: totalPrice,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <section
      id="menu"
      className="text-crisp relative z-10 mx-auto min-h-screen w-full max-w-7xl px-6 py-28 sm:px-10 lg:py-36"
    >
      {/* Minimalist Section Heading */}
      <div className="mb-12 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="font-mono-label text-[10px] tracking-[0.3em] text-[#e09f5a] uppercase">
            Real 3D Menu · 04
          </span>
          <h2 className="font-display mt-3 text-4xl font-medium tracking-tight text-[#f4efe8] sm:text-5xl">
            The Wood-Fired{' '}
            <span className="italic font-normal text-[#e09f5a]">Collection</span>
          </h2>
        </div>
        <p className="max-w-xs text-sm text-[#9a9086]">
          Orbit 360° in real 3D, pull a warm slice, or separate every layer.
        </p>
      </div>

      {/* Main Minimalist Two-Column Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* LEFT: Clean Real 3D Stage */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-transparent">
            {/* Minimal Top Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-4 text-xs">
                {(
                  [
                    { id: 'whole', label: 'Whole' },
                    { id: 'slice', label: 'Slice' },
                    { id: 'explode', label: 'Layers' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setViewMode(mode.id)}
                    className={`pb-0.5 transition ${
                      viewMode === mode.id
                        ? 'border-b border-[#e09f5a] text-[#f4efe8]'
                        : 'text-[#9a9086] hover:text-[#f4efe8]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 text-[#9a9086]">
                <button
                  type="button"
                  onClick={() =>
                    setCameraPreset((prev) => (prev === 'angle' ? 'top' : 'angle'))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-white/12 px-2.5 py-1 text-[11px] transition hover:border-white/30 hover:text-[#f4efe8]"
                  title="Toggle camera angle"
                >
                  <Camera className="h-3 w-3" />
                  <span>{cameraPreset === 'angle' ? 'Top' : '3/4'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAutoSpin((s) => !s)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/12 transition hover:border-white/30 hover:text-[#f4efe8]"
                  title={autoSpin ? 'Pause rotation' : 'Resume rotation'}
                >
                  {autoSpin ? (
                    <Pause className="h-3 w-3" />
                  ) : (
                    <Play className="h-3 w-3" />
                  )}
                </button>
                <div className="hidden items-center gap-1 sm:flex">
                  <button
                    type="button"
                    onClick={() =>
                      setZoomScale((z) => Math.max(0.8, +(z - 0.12).toFixed(2)))
                    }
                    className="p-1 hover:text-[#f4efe8]"
                    aria-label="Zoom out"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setZoomScale((z) => Math.min(1.36, +(z + 0.12).toFixed(2)))
                    }
                    className="p-1 hover:text-[#f4efe8]"
                    aria-label="Zoom in"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Live WebGL 3D Canvas */}
            <div className="relative h-[430px] w-full sm:h-[510px] lg:h-[550px]">
              <div
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                  background:
                    'radial-gradient(circle at 50% 52%, rgba(224,159,90,0.12) 0%, rgba(9,8,7,0) 65%)',
                }}
              />
              <MenuPizzaCanvas
                pizza={selectedPizza}
                crust={selectedCrust}
                extras={extras}
                viewMode={viewMode}
                autoSpin={autoSpin}
                cameraPreset={cameraPreset}
                zoomScale={zoomScale}
                sizeScale={size === '16"' ? 1.07 : 0.96}
              />

              <div className="pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-1.5 text-[11px] text-[#9a9086]">
                <Rotate3d className="h-3.5 w-3.5 text-[#e09f5a]" />
                <span>Drag 360°</span>
              </div>
            </div>

            {/* Minimal Bottom Info Line */}
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-white/10 px-5 py-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#f4efe8]">
                  {selectedPizza.name}
                </h3>
                <p className="text-xs text-[#9a9086]">
                  {selectedPizza.italianSubtitle}
                </p>
              </div>
              <span className="font-mono-label text-xs text-[#9a9086]">
                {selectedPizza.ovenTemp} · {selectedPizza.bakeTime}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT: Minimal Tasting Menu List & Customizer */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Clean Hairline Menu List */}
          <div className="divide-y divide-white/10 border-y border-white/10">
            {PIZZAS.map((pizza) => {
              const active = pizza.id === selectedId;
              return (
                <button
                  key={pizza.id}
                  type="button"
                  onClick={() => handleSelectPizza(pizza.id)}
                  className="group flex w-full items-baseline justify-between py-3.5 text-left transition"
                >
                  <div className="pr-4">
                    <span
                      className={`font-display text-lg transition-colors ${
                        active
                          ? 'text-[#e09f5a]'
                          : 'text-[#f4efe8] group-hover:text-[#e09f5a]'
                      }`}
                    >
                      {pizza.name}
                    </span>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#9a9086]">
                      {pizza.italianSubtitle}
                    </p>
                  </div>
                  <span className="font-mono-label shrink-0 text-sm text-[#f4efe8]">
                    ${pizza.price}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Details & Minimal Customization */}
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-[#cfc6bc]">
              {selectedPizza.description}
            </p>

            {/* Crust Picker */}
            <div>
              <span className="font-mono-label mb-2 block text-[10px] tracking-[0.2em] text-[#9a9086] uppercase">
                Dough
              </span>
              <div className="flex flex-wrap gap-2">
                {CRUST_OPTIONS.map((c) => {
                  const active = c.id === crustId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCrustId(c.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs transition ${
                        active
                          ? 'border-[#e09f5a] text-[#f4efe8]'
                          : 'border-white/15 text-[#9a9086] hover:border-white/35 hover:text-[#f4efe8]'
                      }`}
                    >
                      {c.name}
                      {c.priceDelta > 0 ? ` +$${c.priceDelta}` : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Diameter + Extras */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono-label mb-2 block text-[10px] tracking-[0.2em] text-[#9a9086] uppercase">
                  Size
                </span>
                <div className="flex gap-2">
                  {(['12"', '16"'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSize(sz)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs transition ${
                        size === sz
                          ? 'border-[#f4efe8] bg-[#f4efe8] text-[#090807]'
                          : 'border-white/15 text-[#9a9086] hover:text-[#f4efe8]'
                      }`}
                    >
                      {sz} {sz === '16"' ? '+$6' : ''}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <span className="font-mono-label mb-2 block text-[10px] tracking-[0.2em] text-[#9a9086] uppercase">
                Add 3D Toppings
              </span>
              <div className="flex flex-wrap gap-1.5">
                {EXTRA_TOPPINGS.map((top) => {
                  const active = extras.includes(top.id);
                  return (
                    <button
                      key={top.id}
                      type="button"
                      onClick={() => toggleExtra(top.id)}
                      className={`rounded-full border px-3 py-1 text-xs transition ${
                        active
                          ? 'border-[#e09f5a] text-[#f4efe8]'
                          : 'border-white/15 text-[#9a9086] hover:border-white/35 hover:text-[#f4efe8]'
                      }`}
                    >
                      + {top.name} (${top.price})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Primary Action */}
            <button
              type="button"
              onClick={handleAdd}
              className={`flex w-full items-center justify-between rounded-full px-6 py-3.5 text-sm font-medium transition ${
                justAdded
                  ? 'bg-[#e09f5a] text-[#090807]'
                  : 'bg-[#f4efe8] text-[#090807] hover:bg-[#e09f5a]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {justAdded && <Check className="h-4 w-4" />}
                <span>
                  {justAdded ? 'Added to Bag' : `Add ${selectedPizza.name}`}
                </span>
              </span>
              <span className="font-mono-label">${totalPrice.toFixed(2)}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
