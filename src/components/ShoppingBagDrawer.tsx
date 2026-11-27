import React, { useEffect, useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2, ArrowRight } from 'lucide-react';
import type { BagItem } from '../types/product';
import { formatOMR } from '../utils/format';

interface ShoppingBagDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
}

export const ShoppingBagDrawer: React.FC<ShoppingBagDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
}) => {
  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'demo-preview' | 'demo-confirmed'>('bag');
  const [demoOrderRef, setDemoOrderRef] = useState('');

  useEffect(() => {
    if (!open) {
      setCheckoutStep('bag');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPriceOMR * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleConfirmDemoOrder = () => {
    const code = Math.floor(1000 + Math.random() * 9000);
    setDemoOrderRef(`IP-${code}`);
    setCheckoutStep('demo-confirmed');
    onClearBag();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-l border-white/12 bg-[#08080A] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-5 w-5 text-zinc-300" strokeWidth={1.75} />
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
              Shopping Bag
            </h2>
            <span className="font-[family-name:var(--font-mono)] text-xs text-zinc-400 tabular-nums">
              ({totalCount})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-zinc-300 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-6">
          {checkoutStep === 'demo-confirmed' ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 className="h-12 w-12 text-white" strokeWidth={1.35} />
              <p className="mt-5 text-xs uppercase tracking-[0.22em] text-zinc-400">
                Simulated Demo Confirmation
              </p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-white">
                Demo Order {demoOrderRef}
              </h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-400">
                This is a simulated demonstration order preview. No real payment was collected, and no real purchase was placed.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCheckoutStep('bag');
                  onClose();
                }}
                className="mt-7 inline-flex h-11 items-center gap-2 bg-white px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#050505] transition-colors hover:bg-zinc-200 cursor-pointer"
              >
                <span>Return to Showcase</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.02]">
                <ShoppingBag className="h-7 w-7 text-zinc-500" strokeWidth={1.4} />
              </div>
              <h3 className="mt-5 font-[family-name:var(--font-display)] text-xl font-medium text-white">
                Your bag is empty
              </h3>
              <p className="mt-2 max-w-xs text-sm text-zinc-400">
                Select an iPhone model from the collection to preview your configuration here.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  document.querySelector('#collection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-6 inline-flex h-11 items-center gap-2 border border-white/20 px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-white hover:text-[#050505] cursor-pointer"
              >
                <span>Explore Collection</span>
              </button>
            </div>
          ) : checkoutStep === 'demo-preview' ? (
            <div className="space-y-6">
              <div className="border border-white/12 bg-[#0D0D10] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-300">
                  Demo Checkout Interface Only
                </p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Phone Store is a demonstration flagship website. Real payment details, addresses, and personal billing data are intentionally not collected.
                </p>
              </div>

              <div className="space-y-3 border-t border-white/[0.08] pt-4">
                <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                  Order Summary ({totalCount} {totalCount === 1 ? 'item' : 'items'})
                </p>
                {items.map((item) => (
                  <div key={item.key} className="flex justify-between gap-4 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-white">
                        {item.quantity} × {item.productName}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {item.storage} · {item.color.name}
                      </p>
                    </div>
                    <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-zinc-200 shrink-0">
                      {formatOMR(item.unitPriceOMR * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-4 border-b border-white/[0.07] pb-5 last:border-b-0"
                >
                  <img
                    src={item.image}
                    alt={item.productName}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 shrink-0 border border-white/[0.08] object-cover bg-[#050505]"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-[family-name:var(--font-display)] text-base font-medium text-white">
                          {item.productName}
                        </h3>
                        <div className="mt-1 flex items-center gap-2 text-xs text-zinc-400">
                          <span className="font-[family-name:var(--font-mono)]">{item.storage}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full border border-white/25"
                              style={{ backgroundColor: item.color.hex }}
                            />
                            {item.color.name}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.productName} from bag`}
                        className="p-1.5 text-zinc-500 transition-colors hover:text-white cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-white/12 bg-[#0E0E11]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.productName}`}
                          className="flex h-8 w-8 items-center justify-center text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="flex h-8 min-w-[2rem] items-center justify-center font-[family-name:var(--font-mono)] text-xs tabular-nums text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label={`Increase quantity of ${item.productName}`}
                          className="flex h-8 w-8 items-center justify-center text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-[family-name:var(--font-mono)] text-sm font-medium tabular-nums text-white">
                        {formatOMR(item.unitPriceOMR * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Subtotal & Demo Checkout Action */}
        {items.length > 0 && checkoutStep !== 'demo-confirmed' && (
          <div className="border-t border-white/[0.08] bg-[#060608] px-6 py-5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-[0.18em] text-zinc-400">
                Demo Subtotal
              </span>
              <span className="font-[family-name:var(--font-mono)] text-xl font-semibold tabular-nums text-white">
                {formatOMR(subtotal)}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-zinc-500">
              DEMO interface only · No real charges or payment collection.
            </p>

            {checkoutStep === 'bag' ? (
              <button
                type="button"
                onClick={() => setCheckoutStep('demo-preview')}
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 bg-white text-xs font-semibold uppercase tracking-[0.18em] text-[#050505] transition-colors hover:bg-zinc-200 cursor-pointer"
              >
                <span>Proceed to Demo Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCheckoutStep('bag')}
                  className="flex h-12 items-center justify-center border border-white/15 text-xs font-medium uppercase tracking-[0.14em] text-zinc-300 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDemoOrder}
                  className="flex h-12 items-center justify-center bg-white text-xs font-semibold uppercase tracking-[0.14em] text-[#050505] transition-colors hover:bg-zinc-200 cursor-pointer"
                >
                  Simulate Order
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
