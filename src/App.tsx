import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { IPHONE_MODELS } from './data/products';
import type { BagItem, ColorOption, IPhoneModel } from './types/product';
import { prefersReducedMotion } from './utils/format';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CollectionSection } from './components/CollectionSection';
import { Studio3DShowcase } from './components/Studio3DShowcase';
import { CompareSection } from './components/CompareSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ShoppingBagDrawer } from './components/ShoppingBagDrawer';
import { SearchOverlay } from './components/SearchOverlay';

const BAG_STORAGE_KEY = 'iplanet_demo_bag_v1';

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const heroParallaxRef = useRef<HTMLDivElement | null>(null);

  const [bagItems, setBagItems] = useState<BagItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(BAG_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BagItem[]) : [];
    } catch {
      return [];
    }
  });

  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [detailState, setDetailState] = useState<{
    product: IPhoneModel | null;
    storage?: string;
    colorId?: string;
  }>({ product: null });

  const [studio3DModelId, setStudio3DModelId] = useState<string>(IPHONE_MODELS[0].id);
  const [studio3DColorId, setStudio3DColorId] = useState<string>(IPHONE_MODELS[0].colorOptions[0].id);

  // Initialize liquid exponential Lenis smooth scrolling + frame-locked hero parallax
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.4,
      autoRaf: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ({ scroll }: { scroll: number }) => {
      const el = heroParallaxRef.current;
      if (el && scroll < 1100) {
        const offset = Math.min(scroll * 0.08, 64);
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
      }
    });

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause background smooth scroll when an overlay/modal is open
  useEffect(() => {
    const anyOverlayOpen = bagOpen || searchOpen || Boolean(detailState.product);
    if (!lenisRef.current) return;
    if (anyOverlayOpen) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [bagOpen, searchOpen, detailState.product]);

  // Persist demo bag locally
  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [bagItems]);

  // Cmd/Ctrl + K opens search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectStudioModel = (modelId: string) => {
    const found = IPHONE_MODELS.find((m) => m.id === modelId);
    if (!found) return;
    setStudio3DModelId(found.id);
    if (!found.colorOptions.some((c) => c.id === studio3DColorId)) {
      setStudio3DColorId(found.colorOptions[0].id);
    }
  };

  const scrollToSection = (selector: string) => {
    const target = document.querySelector(selector) as HTMLElement | null;
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleInspectIn3D = (productId: string, colorId: string) => {
    setStudio3DModelId(productId);
    setStudio3DColorId(colorId);
    scrollToSection('#studio-3d');
  };

  const handleAddToBag = (
    product: IPhoneModel,
    storage: string,
    color: ColorOption,
    quantity: number
  ) => {
    const storageObj =
      product.storageOptions.find((s) => s.capacity === storage) ?? product.storageOptions[0];
    const key = `${product.id}__${storageObj.capacity}__${color.id}`;

    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: Math.min(20, item.quantity + quantity) } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          productName: product.name,
          image: product.image,
          storage: storageObj.capacity,
          color,
          unitPriceOMR: storageObj.demoPriceOMR,
          quantity,
        },
      ];
    });
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearBag = () => {
    setBagItems([]);
  };

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F7]">
      <Preloader />

      <Navbar
        bagCount={totalBagCount}
        onOpenBag={() => setBagOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onNavigate={scrollToSection}
      />

      <main>
        <HeroSection onNavigate={scrollToSection} parallaxRef={heroParallaxRef} />

        <CollectionSection
          products={IPHONE_MODELS}
          onSelectProduct={(product, storage, colorId) =>
            setDetailState({ product, storage, colorId })
          }
          onAddToBag={handleAddToBag}
        />

        <Studio3DShowcase
          products={IPHONE_MODELS}
          selectedModelId={studio3DModelId}
          selectedColorId={studio3DColorId}
          onSelectModel={handleSelectStudioModel}
          onSelectColor={setStudio3DColorId}
        />

        <CompareSection
          products={IPHONE_MODELS}
          onSelectProduct={(product) => setDetailState({ product })}
        />

        <AboutSection />
      </main>

      <Footer
        products={IPHONE_MODELS}
        onSelectProduct={(product) => setDetailState({ product })}
      />

      <ProductDetailModal
        product={detailState.product}
        initialStorage={detailState.storage}
        initialColorId={detailState.colorId}
        allProducts={IPHONE_MODELS}
        onClose={() => setDetailState({ product: null })}
        onAddToBag={handleAddToBag}
        onSwitchProduct={(product) => setDetailState({ product })}
        onInspectIn3D={handleInspectIn3D}
      />

      <ShoppingBagDrawer
        open={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearBag={handleClearBag}
      />

      <SearchOverlay
        open={searchOpen}
        products={IPHONE_MODELS}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(product) => setDetailState({ product })}
      />
    </div>
  );
}
