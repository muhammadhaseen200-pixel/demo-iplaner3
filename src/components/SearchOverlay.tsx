import React, { useEffect, useRef, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import type { IPhoneModel } from '../types/product';
import { formatOMR } from '../utils/format';

interface SearchOverlayProps {
  open: boolean;
  products: IPhoneModel[];
  onClose: () => void;
  onSelectProduct: (product: IPhoneModel) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  open,
  products,
  onClose,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = !trimmed
    ? products
    : products.filter((p) => {
        const haystack = [
          p.name,
          p.tagline,
          p.specs.chip,
          p.specs.camera,
          p.specs.display,
          ...p.colorOptions.map((c) => c.name),
          ...p.storageOptions.map((s) => s.capacity),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(trimmed);
      });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/85 p-4 pt-20 sm:pt-28"
      role="dialog"
      aria-modal="true"
      aria-label="Search iPhone collection"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl border border-white/15 bg-[#0A0A0C] shadow-2xl">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-4">
          <Search className="h-5 w-5 shrink-0 text-zinc-400" strokeWidth={1.75} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by model, chip, capacity, or finish (e.g. A19 Pro, 1TB, Titanium)..."
            aria-label="Search iPhone models"
            className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div data-lenis-prevent className="max-h-[60vh] overflow-y-auto p-3">
          {matches.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-sm text-zinc-400">
                No iPhone models matched "{query}".
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-3 text-xs font-medium text-white underline underline-offset-4 cursor-pointer"
              >
                Show all {products.length} models
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {matches.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(item);
                    }}
                    className="group flex w-full items-center gap-4 px-3 py-3 text-left transition-colors hover:bg-white/[0.04] cursor-pointer"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      style={{ backgroundColor: item.imageFallbackBg }}
                      className="h-14 w-16 shrink-0 border border-white/[0.08] object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="truncate font-[family-name:var(--font-display)] text-base font-medium text-white">
                          {item.name}
                        </span>
                        <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-zinc-300 shrink-0">
                          From {formatOMR(item.storageOptions[0].demoPriceOMR)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-zinc-400">
                        {item.specs.chip} · {item.specs.display}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
