import React, { useState } from 'react';
import { ArrowUpRight, Check, Plus, Smartphone } from 'lucide-react';
import type { ColorOption, IPhoneModel } from '../types/product';
import { formatOMR } from '../utils/format';

interface CollectionSectionProps {
  products: IPhoneModel[];
  onSelectProduct: (product: IPhoneModel, initialStorage?: string, initialColorId?: string) => void;
  onAddToBag: (product: IPhoneModel, storage: string, color: ColorOption, quantity: number) => void;
}

type SeriesFilter = 'all' | 'duo' | '18' | '17' | '16' | '15' | '14' | '13' | '12' | '11';

interface ProductCardProps {
  product: IPhoneModel;
  index: number;
  onSelectProduct: (product: IPhoneModel, storage: string, colorId: string) => void;
  onAddToBag: (product: IPhoneModel, storage: string, color: ColorOption, quantity: number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelectProduct,
  onAddToBag,
}) => {
  const [selectedStorage, setSelectedStorage] = useState(product.storageOptions[0].capacity);
  const [selectedColorId, setSelectedColorId] = useState(product.colorOptions[0].id);
  const [justAdded, setJustAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const activeStorageObj =
    product.storageOptions.find((s) => s.capacity === selectedStorage) ?? product.storageOptions[0];
  const activeColor =
    product.colorOptions.find((c) => c.id === selectedColorId) ?? product.colorOptions[0];

  const handleAdd = () => {
    onAddToBag(product, activeStorageObj.capacity, activeColor, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article
      className="group flex flex-col justify-between border border-white/[0.08] bg-[#0B0B0D] transition-colors duration-200 hover:border-white/22"
    >
      {/* Studio Photography Slot */}
      <div>
        <div
          onClick={() => onSelectProduct(product, activeStorageObj.capacity, activeColor.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectProduct(product, activeStorageObj.capacity, activeColor.id);
            }
          }}
          aria-label={`Inspect ${product.name}`}
          className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/[0.06] cursor-pointer"
          style={{ backgroundColor: product.imageFallbackBg }}
        >
          {!imgError ? (
            <img
              src={product.image}
              alt={`${product.name} official Apple product photograph`}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              onError={() => setImgError(true)}
              className="h-full w-full object-contain object-center p-2 transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-b from-[#141418] to-[#08080A] p-6 text-center">
              <Smartphone className="h-10 w-10 text-zinc-500" strokeWidth={1.25} />
              <span className="font-[family-name:var(--font-display)] text-base font-medium text-zinc-300">
                {product.name}
              </span>
            </div>
          )}

          {/* Subtle bottom gradient scrim only on dark-studio photography */}
          {product.imageFallbackBg === '#000000' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0B0B0D] to-transparent"
            />
          )}
        </div>

        {/* Product Copy & Selectors */}
        <div className="px-6 pt-4 pb-5">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>{product.series === 'duo' ? 'iPhone Duo Series' : `iPhone ${product.series} Series`}</span>
            <span aria-hidden="true">·</span>
            <span>{product.releaseYear}</span>
            <span aria-hidden="true">·</span>
            <span>{product.demoStockLabel}</span>
          </div>

          <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-white">
            {product.name}
          </h3>

          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-zinc-400">
            {product.description}
          </p>

          {/* Storage Selector */}
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs text-zinc-400">
              <span>Capacity</span>
              <span className="font-[family-name:var(--font-mono)] text-zinc-300">
                {activeStorageObj.capacity}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={`${product.name} storage capacity`}>
              {product.storageOptions.map((opt) => {
                const isActive = opt.capacity === activeStorageObj.capacity;
                return (
                  <button
                    key={opt.capacity}
                    type="button"
                    onClick={() => setSelectedStorage(opt.capacity)}
                    aria-pressed={isActive}
                    className={`min-h-[34px] border px-3 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'border-white bg-white text-[#050505]'
                        : 'border-white/12 bg-white/[0.02] text-zinc-300 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {opt.capacity}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Selector */}
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs text-zinc-400">
              <span>Finish</span>
              <span className="text-zinc-200">{activeColor.name}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5" role="group" aria-label={`${product.name} finish color`}>
              {product.colorOptions.map((color) => {
                const isActive = color.id === activeColor.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => setSelectedColorId(color.id)}
                    aria-label={color.name}
                    aria-pressed={isActive}
                    title={color.name}
                    className={`relative flex h-7 w-7 items-center justify-center rounded-full transition-transform duration-150 cursor-pointer ${
                      isActive
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0B0B0D] scale-105'
                        : 'ring-1 ring-white/20 hover:scale-105 hover:ring-white/45'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Pricing & Actions Footer */}
      <div className="border-t border-white/[0.07] px-6 py-5">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <span className="block text-[11px] uppercase tracking-[0.18em] text-zinc-500">
              Demo Price
            </span>
            <span className="mt-0.5 block font-[family-name:var(--font-mono)] text-lg font-medium tabular-nums text-white">
              {formatOMR(activeStorageObj.demoPriceOMR)}
            </span>
          </div>
          <span className="text-xs text-zinc-500">Illustrative OMR</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onSelectProduct(product, activeStorageObj.capacity, activeColor.id)}
            className="inline-flex h-11 items-center justify-center gap-1.5 border border-white/15 bg-transparent px-4 text-xs font-medium tracking-wide text-white transition-colors duration-200 hover:border-white/40 hover:bg-white/[0.05] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
          </button>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex h-11 items-center justify-center gap-1.5 px-4 text-xs font-semibold tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
              justAdded
                ? 'bg-zinc-200 text-[#050505]'
                : 'bg-white text-[#050505] hover:bg-zinc-200'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export const CollectionSection: React.FC<CollectionSectionProps> = ({
  products,
  onSelectProduct,
  onAddToBag,
}) => {
  const [filter, setFilter] = useState<SeriesFilter>('all');

  const filteredProducts =
    filter === 'all' ? products : products.filter((p) => p.series === filter);

  const tabs: { id: SeriesFilter; label: string }[] = [
    { id: 'all', label: 'All Models' },
    { id: 'duo', label: 'Duo' },
    { id: '18', label: '18' },
    { id: '17', label: '17' },
    { id: '16', label: '16' },
    { id: '15', label: '15' },
    { id: '14', label: '14' },
    { id: '13', label: '13' },
    { id: '12', label: '12' },
    { id: '11', label: '11' },
  ];

  return (
    <section id="collection" className="relative border-t border-white/[0.06] bg-[#000000] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-zinc-400">
              Curated Flagship Lineup · Demo Storefront
            </p>
            <h2
              className="mt-3 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-silver-gradient sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              The Collection.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              Select capacity and finish directly to preview illustrative OMR pricing, explore complete specifications, or add to your demonstration bag.
            </p>
          </div>

          {/* Series Filter Segmented Controls */}
          <div
            className="inline-flex flex-wrap items-center gap-1 border border-white/10 bg-[#0B0B0D] p-1 self-start lg:self-auto"
            role="tablist"
            aria-label="Filter iPhone lineup by generation"
          >
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-4 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#050505]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              index={idx}
              onSelectProduct={onSelectProduct}
              onAddToBag={onAddToBag}
            />
          ))}
        </div>

        <p className="mt-10 text-xs text-zinc-500">
          Demo Notice · All prices shown in Omani Rial (OMR) and stock indicators are illustrative demonstration figures only.
        </p>
      </div>
    </section>
  );
};
