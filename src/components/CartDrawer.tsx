import { useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { EXTRA_TOPPINGS } from '../data/pizzas';
import type { CartItem } from './Real3DMenuSection';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onClear: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onClear,
}: CartDrawerProps) {
  const [orderPlaced, setOrderPlaced] = useState(false);

  const subtotal = items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);
  const totalCount = items.reduce((sum, it) => sum + it.quantity, 0);

  const handleCheckout = () => {
    setOrderPlaced(true);
    setTimeout(() => {
      onClear();
    }, 600);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 transition-opacity"
        onClick={() => {
          setOrderPlaced(false);
          onClose();
        }}
      />

      <aside
        data-lenis-prevent
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0c0a09] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <h3 className="font-display text-xl font-semibold text-[#f4efe8]">
            Order Bag ({totalCount})
          </h3>
          <button
            type="button"
            onClick={() => {
              setOrderPlaced(false);
              onClose();
            }}
            className="rounded-full border border-white/15 p-2 text-[#9a9086] transition hover:text-[#f4efe8]"
            aria-label="Close bag"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {orderPlaced ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 className="mb-4 h-10 w-10 text-[#e09f5a]" />
              <h4 className="font-display text-2xl font-semibold text-[#f4efe8]">
                Into the Oven
              </h4>
              <p className="mt-2 max-w-xs text-sm text-[#9a9086]">
                Your dough is being stretched now. Fresh from the stone deck in 90 seconds.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderPlaced(false);
                  onClose();
                }}
                className="mt-6 rounded-full bg-[#f4efe8] px-6 py-2.5 text-xs font-medium text-[#090807]"
              >
                Done
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-lg text-[#f4efe8]">Your bag is empty</p>
              <p className="mt-1 text-xs text-[#9a9086]">
                Select any pizza from the 3D menu to begin.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {items.map((item) => {
                const extraNames = item.extras
                  .map((id) => EXTRA_TOPPINGS.find((t) => t.id === id)?.name)
                  .filter(Boolean);
                return (
                  <div key={item.key} className="py-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-display text-base font-medium text-[#f4efe8]">
                          {item.pizza.name}
                        </h4>
                        <p className="text-xs text-[#9a9086]">
                          {item.size} · {item.crustName}
                        </p>
                        {extraNames.length > 0 && (
                          <p className="mt-1 text-[11px] text-[#e09f5a]">
                            + {extraNames.join(', ')}
                          </p>
                        )}
                      </div>
                      <span className="font-mono-label text-sm text-[#f4efe8]">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center gap-2 rounded-full border border-white/15 px-2 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          className="p-1 text-[#9a9086] hover:text-[#f4efe8]"
                          aria-label="Decrease quantity"
                        >
                          {item.quantity === 1 ? (
                            <Trash2 className="h-3 w-3" />
                          ) : (
                            <Minus className="h-3 w-3" />
                          )}
                        </button>
                        <span className="font-mono-label w-4 text-center text-xs text-[#f4efe8]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          className="p-1 text-[#9a9086] hover:text-[#f4efe8]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-mono-label text-xs text-[#9a9086]">
                        ${item.unitPrice.toFixed(2)} each
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 && !orderPlaced && (
          <div className="border-t border-white/10 px-6 py-5">
            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="text-[#9a9086]">Subtotal</span>
              <span className="font-mono-label text-base font-medium text-[#f4efe8]">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-full bg-[#f4efe8] py-3.5 text-sm font-medium text-[#090807] transition hover:bg-[#e09f5a]"
            >
              Place Order · ${subtotal.toFixed(2)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
