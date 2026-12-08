import { useEffect, useState } from 'react';
import { SCROLL_CHAPTERS } from '../data/pizzas';
import { scrollState, subscribeChapter } from '../store/scrollStore';

interface NavigationChromeProps {
  cartCount: number;
  onOpenCart: () => void;
  onNavigate: (id: string) => void;
}

export function NavigationChrome({
  cartCount,
  onOpenCart,
  onNavigate,
}: NavigationChromeProps) {
  const [activeIdx, setActiveIdx] = useState(scrollState.activeChapter);

  useEffect(() => {
    return subscribeChapter(setActiveIdx);
  }, []);

  return (
    <>
      {/* Minimalist Frameless Top Bar */}
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-40 px-6 py-6 sm:px-10">
        <div className="text-crisp pointer-events-auto mx-auto flex max-w-7xl items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('hero')}
            className="font-display text-lg font-semibold tracking-wide text-[#f4efe8] transition hover:text-[#e09f5a]"
          >
            PIZZZA MANIA
          </button>

          <nav className="hidden items-center gap-8 text-xs tracking-[0.14em] text-[#9a9086] uppercase md:flex">
            {[
              { id: 'hero', label: 'Dough' },
              { id: 'prep', label: 'Sauce' },
              { id: 'oven', label: 'Oven' },
              { id: 'menu', label: '3D Menu' },
              { id: 'serve', label: 'Serve' },
            ].map((item, idx) => {
              const active = activeIdx === idx || (idx === 4 && activeIdx === 5);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`transition-colors ${
                    active ? 'text-[#f4efe8]' : 'hover:text-[#f4efe8]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenCart}
            className="font-mono-label inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs text-[#f4efe8] transition hover:border-[#e09f5a] hover:text-[#e09f5a]"
          >
            <span>Bag</span>
            <span className="text-[#e09f5a]">({cartCount})</span>
          </button>
        </div>
      </header>

      {/* Minimalist Right-Edge Hairline Progress Indicator */}
      <aside className="fixed top-1/2 right-6 z-30 hidden -translate-y-1/2 flex-col items-end gap-3.5 xl:flex">
        {SCROLL_CHAPTERS.map((ch, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onNavigate(ch.id)}
              className="group flex items-center gap-3 text-right"
            >
              <span
                className={`font-mono-label text-[10px] tracking-[0.2em] uppercase transition-opacity ${
                  active
                    ? 'text-[#f4efe8] opacity-90'
                    : 'text-[#9a9086] opacity-0 group-hover:opacity-80'
                }`}
              >
                {ch.number}
              </span>
              <span
                className={`block w-px transition-all duration-300 ${
                  active
                    ? 'h-6 bg-[#e09f5a]'
                    : 'h-2.5 bg-white/25 group-hover:bg-white/60'
                }`}
              />
            </button>
          );
        })}
      </aside>
    </>
  );
}
