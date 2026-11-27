import React, { useEffect, useState } from 'react';
import { X, Plus, Minus, Check, Box, ArrowRight, Smartphone } from 'lucide-react';
import type { ColorOption, IPhoneModel } from '../types/product';
import { formatOMR } from '../utils/format';

interface ProductDetailModalProps {
  product: IPhoneModel | null;
  initialStorage?: string;
  initialColorId?: string;
  allProducts: IPhoneModel[];
  onClose: () => void;
  onAddToBag: (product: IPhoneModel, storage: string, color: ColorOption, quantity: number) => void;
  onSwitchProduct: (product: IPhoneModel) => void;
  onInspectIn3D: (productId: string, colorId: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  initialStorage,
  initialColorId,
  allProducts,
  onClose,
  onAddToBag,
  onSwitchProduct,
  onInspectIn3D,
}) => {
  const [selectedStorage, setSelectedStorage] = useState('');
  const [selectedColorId, setSelectedColorId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedStorage(initialStorage ?? product.storageOptions[0].capacity);
    setSelectedColorId(initialColorId ?? product.colorOptions[0].id);
    setQuantity(1);
    setAdded(false);
    setImgError(false);
  }, [product, initialStorage, initialColorId]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeStorage =
    product.storageOptions.find((s) => s.capacity === selectedStorage) ?? product.storageOptions[0];
  const activeColor =
    product.colorOptions.find((c) => c.id === selectedColorId) ?? product.colorOptions[0];

  const totalOMR = activeStorage.demoPriceOMR * quantity;
  const relatedProducts = allProducts.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAdd = () => {
    onAddToBag(product, activeStorage.capacity, activeColor, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} details`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-white/12 bg-[#08080A] text-white shadow-2xl"
      >
        {/* Close Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/[0.08] bg-[#08080A] px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span>Phone Store Showroom</span>
            <span aria-hidden="true">/</span>
            <span className="text-zinc-200">{product.name}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-zinc-300 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main Two-Column Purchase Module */}
        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
          {/* Left: Studio Visual + 3D Bridge */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div
              className="relative aspect-[4/3] w-full overflow-hidden border border-white/[0.07]"
              style={{ backgroundColor: product.imageFallbackBg }}
            >
              {!imgError ? (
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-contain object-center p-2"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-zinc-400">
                  <Smartphone className="h-12 w-12" strokeWidth={1.25} />
                  <span>{product.name}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onInspectIn3D(product.id, activeColor.id);
              }}
              className="flex h-11 w-full items-center justify-center gap-2 border border-white/15 bg-white/[0.03] px-4 text-xs font-medium uppercase tracking-[0.16em] text-zinc-200 transition-colors hover:border-white/35 hover:bg-white/[0.07] cursor-pointer"
            >
              <Box className="h-4 w-4" />
              <span>Inspect in Interactive 3D Studio</span>
            </button>

            {/* Verified Hardware Quick Summary */}
            <div className="border border-white/[0.08] bg-[#0B0B0D] p-5">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">
                Verified Hardware Specifications
              </p>
              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                  <dt className="text-zinc-500 shrink-0">Display</dt>
                  <dd className="text-right text-zinc-200">{product.specs.display}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                  <dt className="text-zinc-500 shrink-0">Silicon</dt>
                  <dd className="text-right text-zinc-200">{product.specs.chip}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                  <dt className="text-zinc-500 shrink-0">Camera</dt>
                  <dd className="text-right text-zinc-200">{product.specs.camera}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-white/[0.06] pb-2.5">
                  <dt className="text-zinc-500 shrink-0">Battery</dt>
                  <dd className="text-right text-zinc-200">{product.specs.battery}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500 shrink-0">Dimensions</dt>
                  <dd className="text-right font-[family-name:var(--font-mono)] tabular-nums text-zinc-200">
                    {product.specs.dimensions} · {product.specs.weight}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right: Contiguous Purchase Configuration */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs text-zinc-400">
                {product.series === 'duo' ? 'iPhone Duo Series' : `iPhone ${product.series} Series`} · {product.demoStockLabel}
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-silver-gradient sm:text-4xl">
                {product.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {product.description}
              </p>

              {/* Storage Picker */}
              <div className="mt-7">
                <span className="block text-xs font-medium uppercase tracking-[0.16em] text-zinc-400">
                  1. Select Storage Capacity
                </span>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {product.storageOptions.map((opt) => {
                    const active = opt.capacity === activeStorage.capacity;
                    return (
                      <button
                        key={opt.capacity}
                        type="button"
                        onClick={() => setSelectedStorage(opt.capacity)}
                        aria-pressed={active}
                        className={`flex flex-col items-start border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-white bg-white text-[#050505]'
                            : 'border-white/12 bg-[#0B0B0D] text-white hover:border-white/30'
                        }`}
                      >
                        <span className="font-[family-name:var(--font-mono)] text-sm font-medium">
                          {opt.capacity}
                        </span>
                        <span
                          className={`mt-1 font-[family-name:var(--font-mono)] text-[11px] tabular-nums ${
                            active ? 'text-zinc-700' : 'text-zinc-400'
                          }`}
                        >
                          {formatOMR(opt.demoPriceOMR)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Picker */}
              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-[0.16em] text-zinc-400">
                    2. Select Finish
                  </span>
                  <span className="text-xs font-medium text-white">{activeColor.name}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-3">
                  {product.colorOptions.map((color) => {
                    const active = color.id === activeColor.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setSelectedColorId(color.id)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-2.5 border px-3 py-2 text-xs transition-colors cursor-pointer ${
                          active
                            ? 'border-white bg-white/[0.08] text-white'
                            : 'border-white/12 bg-[#0B0B0D] text-zinc-400 hover:border-white/30 hover:text-zinc-200'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-white/25"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span>{color.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="mt-7">
                <span className="block text-xs font-medium uppercase tracking-[0.16em] text-zinc-400">
                  3. Quantity
                </span>
                <div className="mt-3 inline-flex items-center border border-white/15 bg-[#0B0B0D]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-11 w-11 items-center justify-center text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="flex h-11 min-w-[3rem] items-center justify-center border-x border-white/10 font-[family-name:var(--font-mono)] text-sm tabular-nums text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-11 w-11 items-center justify-center text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Price & Add to Bag */}
            <div className="mt-8 border-t border-white/[0.08] pt-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">
                    Demo Subtotal ({quantity} × {activeStorage.capacity})
                  </span>
                  <div className="mt-1 font-[family-name:var(--font-mono)] text-3xl font-semibold tabular-nums text-white">
                    {formatOMR(totalOMR)}
                  </div>
                </div>
                <span className="text-xs text-zinc-500">Demo Information Only</span>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 bg-white text-xs font-semibold uppercase tracking-[0.18em] text-[#050505] transition-colors hover:bg-zinc-200 cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Added to Shopping Bag</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Related Models Strip */}
        <div className="border-t border-white/[0.08] bg-[#060608] px-6 py-7 sm:px-8">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
              Explore Related Models
            </h3>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {relatedProducts.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSwitchProduct(rel)}
                className="group flex items-center gap-4 border border-white/[0.08] bg-[#0B0B0D] p-3 text-left transition-colors hover:border-white/25 cursor-pointer"
              >
                <img
                  src={rel.image}
                  alt={rel.name}
                  referrerPolicy="no-referrer"
                  style={{ backgroundColor: rel.imageFallbackBg }}
                  className="h-14 w-16 shrink-0 object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-[family-name:var(--font-display)] text-sm font-medium text-white">
                    {rel.name}
                  </p>
                  <p className="mt-0.5 font-[family-name:var(--font-mono)] text-xs tabular-nums text-zinc-400">
                    From {formatOMR(rel.storageOptions[0].demoPriceOMR)}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
