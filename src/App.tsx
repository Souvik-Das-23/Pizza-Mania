import { useCallback, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { BakingStoryCanvas } from './three/BakingStoryCanvas';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { NavigationChrome } from './components/NavigationChrome';
import { Real3DMenuSection, type CartItem } from './components/Real3DMenuSection';
import { CartDrawer } from './components/CartDrawer';

export function App() {
  const { scrollToTarget } = useSmoothScroll();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [tableBooked, setTableBooked] = useState(false);

  const handleAddToCart = useCallback((newItem: Omit<CartItem, 'quantity'>) => {
    setCart((prev) => {
      const existing = prev.find((it) => it.key === newItem.key);
      if (existing) {
        return prev.map((it) =>
          it.key === newItem.key ? { ...it, quantity: it.quantity + 1 } : it
        );
      }
      return [...prev, { ...newItem, quantity: 1 }];
    });
  }, []);

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((it) =>
          it.key === key ? { ...it, quantity: it.quantity + delta } : it
        )
        .filter((it) => it.quantity > 0)
    );
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const totalCartItems = cart.reduce((sum, it) => sum + it.quantity, 0);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#090807] text-[#f4efe8]">
      {/* Fixed Start-to-End Frame-by-Frame 3D Pizza Making Background */}
      <BakingStoryCanvas />

      {/* Minimalist Navigation & Hairline Chapter Rail */}
      <NavigationChrome
        cartCount={totalCartItems}
        onOpenCart={() => setCartOpen(true)}
        onNavigate={scrollToTarget}
      />

      {/* Minimalist Sculpted Editorial Content */}
      <main className="text-crisp relative z-10">
        {/* CHAPTER 01 · HERO (Text Left · 3D Dough Right) */}
        <section
          id="hero"
          className="mx-auto flex min-h-[118vh] w-full max-w-7xl flex-col justify-center px-6 pt-28 pb-16 sm:px-10"
        >
          <div className="max-w-md border-l border-white/15 pl-6 sm:pl-8">
            <span className="font-mono-label text-[10px] tracking-[0.3em] text-[#e09f5a] uppercase">
              Napoli Atelier · 01
            </span>

            <h1 className="font-display mt-4 text-5xl leading-[1.02] font-medium tracking-tight text-[#f4efe8] sm:text-6xl lg:text-7xl">
              Born of Flour,{' '}
              <span className="block italic font-normal text-[#e09f5a]">
                Shaped by Fire.
              </span>
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#cfc6bc]">
              Scroll gently to stretch forty-eight-hour dough, swirl Vesuvius
              tomatoes, blister at 485°C, and serve steaming in 3D.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToTarget('prep')}
                className="inline-flex items-center gap-2 rounded-full bg-[#f4efe8] px-6 py-3 text-xs font-semibold tracking-wide text-[#090807] transition hover:bg-[#e09f5a]"
              >
                <span>Begin Story</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToTarget('menu')}
                className="inline-flex items-center rounded-full border border-white/20 px-6 py-3 text-xs font-medium text-[#f4efe8] transition hover:border-[#e09f5a] hover:text-[#e09f5a]"
              >
                3D Menu
              </button>
            </div>

            <div className="font-mono-label mt-12 flex items-center gap-6 text-[11px] tracking-wider text-[#9a9086]">
              <span>48H FERMENT</span>
              <span className="text-white/20">/</span>
              <span>485°C HEARTH</span>
              <span className="text-white/20">/</span>
              <span>90S BAKE</span>
            </div>
          </div>
        </section>

        {/* CHAPTER 02 · DRESSING (Text Right · 3D Sauce & Toppings Left) */}
        <section
          id="prep"
          className="mx-auto flex min-h-[122vh] w-full max-w-7xl items-center px-6 py-20 sm:px-10"
        >
          <div className="ml-auto max-w-sm border-l border-white/15 pl-6 sm:pl-8">
            <span className="font-mono-label text-[10px] tracking-[0.3em] text-[#e09f5a] uppercase">
              Dressing · 02
            </span>
            <h2 className="font-display mt-3 text-4xl leading-[1.08] font-medium text-[#f4efe8] sm:text-5xl">
              Sun-Ripened{' '}
              <span className="block italic font-normal text-[#e09f5a]">
                Crimson &amp; Silk.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#cfc6bc]">
              Uncooked San Marzano tomatoes spiral across live 00 dough, finished
              with morning fior di latte pearls, crisped salame, and torn basil.
            </p>

            <div className="font-mono-label mt-6 flex gap-6 border-t border-white/10 pt-4 text-[11px] text-[#9a9086]">
              <span>Vesuvius DOP</span>
              <span>Sicilian EVOO</span>
            </div>
          </div>
        </section>

        {/* CHAPTER 03 · INFERNO (Text Left · 3D Brick Oven Right) */}
        <section
          id="oven"
          className="mx-auto flex min-h-[122vh] w-full max-w-7xl items-center px-6 py-20 sm:px-10"
        >
          <div className="max-w-sm border-l border-white/15 pl-6 sm:pl-8">
            <span className="font-mono-label text-[10px] tracking-[0.3em] text-[#e09f5a] uppercase">
              Inferno · 03
            </span>
            <h2 className="font-display mt-3 text-4xl leading-[1.08] font-medium text-[#f4efe8] sm:text-5xl">
              Ninety Seconds{' '}
              <span className="block italic font-normal text-[#e09f5a]">
                at 485°C.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#cfc6bc]">
              Seasoned white oak embers lift the cornicione into airy honeycomb
              clouds, kissing the crust with signature leopard char.
            </p>

            <div className="font-mono-label mt-6 flex gap-6 border-t border-white/10 pt-4 text-[11px] text-[#9a9086]">
              <span>Sorrento Stone</span>
              <span>Oak Fire</span>
            </div>
          </div>
        </section>

        {/* CHAPTER 04 · REAL 3D INTERACTIVE PIZZA MENU */}
        <Real3DMenuSection onAddToCart={handleAddToCart} />

        {/* CHAPTER 05 · SERVE (Text Right · 3D Cut & Pulled Slice Left) */}
        <section
          id="serve"
          className="mx-auto flex min-h-[115vh] w-full max-w-7xl items-center px-6 py-20 sm:px-10"
        >
          <div className="ml-auto max-w-sm border-l border-white/15 pl-6 sm:pl-8">
            <span className="font-mono-label text-[10px] tracking-[0.3em] text-[#e09f5a] uppercase">
              The Serve · 05
            </span>
            <h2 className="font-display mt-3 text-4xl leading-[1.08] font-medium text-[#f4efe8] sm:text-5xl">
              Tempered Steel.{' '}
              <span className="block italic font-normal text-[#e09f5a]">
                Rising Steam.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#cfc6bc]">
              Eight crisp wedges part cleanly across aged walnut—lifting fragrant,
              molten, and golden straight to your plate.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollToTarget('menu')}
                className="rounded-full bg-[#f4efe8] px-5 py-2.5 text-xs font-medium text-[#090807] transition hover:bg-[#e09f5a]"
              >
                Order Custom Pie
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="rounded-full border border-white/20 px-5 py-2.5 text-xs font-medium text-[#f4efe8] transition hover:border-[#e09f5a]"
              >
                Bag ({totalCartItems})
              </button>
            </div>
          </div>
        </section>

        {/* CHAPTER 06 · MINIMALIST FOOTER */}
        <footer
          id="finale"
          className="mx-auto flex min-h-[70vh] w-full max-w-7xl flex-col justify-end px-6 pt-12 pb-16 sm:px-10"
        >
          <div className="border-t border-white/15 pt-10">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <div>
                <span className="font-mono-label text-[10px] tracking-[0.3em] text-[#e09f5a] uppercase">
                  Mangia Bene · 06
                </span>
                <h2 className="font-display mt-2 text-3xl font-medium text-[#f4efe8] sm:text-4xl">
                  Your Seat by the Embers Awaits
                </h2>
                <p className="mt-2 text-xs text-[#9a9086]">
                  48 Via Napoli Quarter · Daily 11:30 – 23:30
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {tableBooked ? (
                  <span className="font-mono-label rounded-full border border-[#e09f5a]/50 px-5 py-2.5 text-xs text-[#e09f5a]">
                    Counter Seat Reserved
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTableBooked(true)}
                    className="rounded-full bg-[#f4efe8] px-6 py-2.5 text-xs font-medium text-[#090807] transition hover:bg-[#e09f5a]"
                  >
                    Reserve Counter Seat
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => scrollToTarget('hero')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-5 py-2.5 text-xs text-[#9a9086] transition hover:border-white/40 hover:text-[#f4efe8]"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  <span>Replay</span>
                </button>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[11px] text-[#9a9086]">
              <span>© {new Date().getFullYear()} PIZZZA MANIA</span>
              <span className="font-mono-label">3D WebGL · Lenis Smooth Scroll</span>
            </div>
          </div>
        </footer>
      </main>

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onClear={handleClearCart}
      />
    </div>
  );
}

export default App;
