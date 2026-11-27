import React, { useState } from 'react';
import { Plus, X, ArrowUpRight } from 'lucide-react';
import type { IPhoneModel } from '../types/product';
import { formatOMR } from '../utils/format';

interface CompareSectionProps {
  products: IPhoneModel[];
  onSelectProduct: (product: IPhoneModel) => void;
}

interface SpecRowConfig {
  id: string;
  label: string;
  getPrimary: (p: IPhoneModel) => string;
  getSecondary?: (p: IPhoneModel) => string;
}

const SPEC_ROWS: SpecRowConfig[] = [
  {
    id: 'display',
    label: 'Display',
    getPrimary: (p) => p.specs.display,
    getSecondary: (p) => p.specs.displayDetails,
  },
  {
    id: 'camera',
    label: 'Camera System',
    getPrimary: (p) => p.specs.camera,
    getSecondary: (p) => p.specs.cameraDetails,
  },
  {
    id: 'chip',
    label: 'Chip',
    getPrimary: (p) => p.specs.chip,
    getSecondary: (p) => p.specs.chipDetails,
  },
  {
    id: 'storage',
    label: 'Storage Options',
    getPrimary: (p) => p.storageOptions.map((s) => s.capacity).join(' · '),
  },
  {
    id: 'battery',
    label: 'Battery Information',
    getPrimary: (p) => p.specs.battery,
    getSecondary: (p) => p.specs.batteryDetails,
  },
  {
    id: 'dimensions',
    label: 'Dimensions & Weight',
    getPrimary: (p) => `${p.specs.dimensions} · ${p.specs.weight}`,
    getSecondary: (p) => p.specs.materials,
  },
  {
    id: 'finishes',
    label: 'Finishes',
    getPrimary: (p) => p.colorOptions.map((c) => c.name).join(', '),
  },
  {
    id: 'price',
    label: 'Demo Starting Price',
    getPrimary: (p) => formatOMR(p.storageOptions[0].demoPriceOMR),
    getSecondary: () => 'Illustrative demo pricing only',
  },
];

export const CompareSection: React.FC<CompareSectionProps> = ({ products, onSelectProduct }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'iphone-18-pro-max',
    'iphone-17-pro-max',
    'iphone-15',
  ]);
  const [highlightDiffs, setHighlightDiffs] = useState(false);

  const selectedModels = selectedIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is IPhoneModel => Boolean(p));

  const handleChangeSlot = (slotIndex: number, newId: string) => {
    setSelectedIds((prev) => {
      const next = [...prev];
      next[slotIndex] = newId;
      return next;
    });
  };

  const handleAddThirdSlot = () => {
    if (selectedIds.length >= 3) return;
    const unused = products.find((p) => !selectedIds.includes(p.id)) ?? products[0];
    setSelectedIds((prev) => [...prev, unused.id]);
  };

  const handleRemoveThirdSlot = () => {
    if (selectedIds.length <= 2) return;
    setSelectedIds((prev) => prev.slice(0, 2));
  };

  const colCountClass =
    selectedModels.length === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2';

  return (
    <section
      id="compare"
      className="relative border-t border-white/[0.06] bg-[#050505] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-zinc-400">
              Verified Specifications
            </p>
            <h2
              className="mt-3 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-silver-gradient sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Compare Models.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              Evaluate display architecture, camera optics, silicon, battery endurance, and physical dimensions side by side.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setHighlightDiffs((prev) => !prev)}
              aria-pressed={highlightDiffs}
              className={`h-10 border px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                highlightDiffs
                  ? 'border-white bg-white text-[#050505]'
                  : 'border-white/15 bg-[#0B0B0D] text-zinc-300 hover:border-white/35 hover:text-white'
              }`}
            >
              {highlightDiffs ? 'Highlighting Differences' : 'Highlight Differences'}
            </button>

            {selectedIds.length < 3 ? (
              <button
                type="button"
                onClick={handleAddThirdSlot}
                className="inline-flex h-10 items-center gap-1.5 border border-white/15 bg-[#0B0B0D] px-4 text-xs font-medium text-zinc-200 transition-colors hover:border-white/35 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add 3rd Model</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRemoveThirdSlot}
                className="inline-flex h-10 items-center gap-1.5 border border-white/15 bg-[#0B0B0D] px-4 text-xs font-medium text-zinc-400 transition-colors hover:border-white/35 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Compare 2 Models</span>
              </button>
            )}
          </div>
        </div>

        {/* Model Selector & Preview Cards */}
        <div className={`mt-12 grid gap-6 ${colCountClass}`}>
          {selectedModels.map((model, slotIdx) => (
            <div
              key={`slot-${slotIdx}-${model.id}`}
              className="flex flex-col border border-white/[0.1] bg-[#0B0B0D] p-5"
            >
              <label
                htmlFor={`compare-select-${slotIdx}`}
                className="text-[11px] uppercase tracking-[0.18em] text-zinc-500"
              >
                Model 0{slotIdx + 1}
              </label>
              <select
                id={`compare-select-${slotIdx}`}
                value={model.id}
                onChange={(e) => handleChangeSlot(slotIdx, e.target.value)}
                className="mt-2 h-11 w-full border border-white/15 bg-[#121216] px-3.5 text-sm font-medium text-white focus:border-white/50 focus:outline-none cursor-pointer"
              >
                {products.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-[#0B0B0D] text-white">
                    {opt.name}
                  </option>
                ))}
              </select>

              <div
                className="mt-5 aspect-[4/3] w-full overflow-hidden border border-white/[0.06]"
                style={{ backgroundColor: model.imageFallbackBg }}
              >
                <img
                  src={model.image}
                  alt={model.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain object-center p-2"
                />
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {model.colorOptions.map((c) => (
                    <span
                      key={c.id}
                      title={c.name}
                      className="h-3 w-3 rounded-full border border-white/25"
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onSelectProduct(model)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition-colors hover:text-white cursor-pointer"
                >
                  <span>Configure</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Matrix */}
        <div className="mt-8 border border-white/[0.08] bg-[#08080A]">
          {SPEC_ROWS.map((row) => {
            const values = selectedModels.map((m) => row.getPrimary(m));
            const allSame = values.every((v) => v === values[0]);
            const dimmed = highlightDiffs && allSame;

            return (
              <div
                key={row.id}
                className={`border-b border-white/[0.07] px-5 py-6 last:border-b-0 transition-opacity duration-200 sm:px-7 ${
                  dimmed ? 'opacity-35' : 'opacity-100'
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
                    {row.label}
                  </h3>
                  {highlightDiffs && !allSame && (
                    <span className="text-[11px] uppercase tracking-[0.16em] text-zinc-300">
                      Differs
                    </span>
                  )}
                </div>

                <div className={`grid gap-6 ${colCountClass}`}>
                  {selectedModels.map((model, idx) => (
                    <div key={`${row.id}-${idx}-${model.id}`}>
                      <p className="text-xs text-zinc-500 md:hidden">{model.name}</p>
                      <p
                        className={`mt-0.5 text-sm font-medium text-white sm:text-base ${
                          row.id === 'dimensions' || row.id === 'price'
                            ? 'font-[family-name:var(--font-mono)] tabular-nums'
                            : ''
                        }`}
                      >
                        {row.getPrimary(model)}
                      </p>
                      {row.getSecondary && (
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                          {row.getSecondary(model)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
