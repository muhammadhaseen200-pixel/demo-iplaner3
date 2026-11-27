import React, { useEffect, useState } from 'react';
import { Search, ShoppingBag, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  bagCount: number;
  onOpenBag: () => void;
  onOpenSearch: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Collection', href: '#collection' },
  { label: 'Compare', href: '#compare' },
  { label: 'About', href: '#about' },
];

export const Navbar: React.FC<NavbarProps> = ({ bagCount, onOpenBag, onOpenSearch }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'px-4 pt-3 sm:px-6'
            : 'px-4 pt-4 sm:px-8 sm:pt-5'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-8 transition-all duration-300 ${
            scrolled
              ? 'max-w-5xl rounded-full border border-white/12 bg-[#0A0A0C]/90 px-5 py-2.5 shadow-[0_16px_48px_rgba(0,0,0,0.65)] backdrop-blur-md'
              : 'max-w-7xl rounded-full border border-white/[0.06] bg-[#08080A]/65 px-6 py-3.5 backdrop-blur-sm'
          }`}
        >
          {/* Zone 1: Custom Brand Mark */}
          <a
            href="#home"
            onClick={(e) => handleLinkClick(e, '#home')}
            className="whitespace-nowrap shrink-0 focus-visible:rounded-md"
            aria-label="iPLANET Home"
          >
            <BrandLogo compact={scrolled} className="text-base sm:text-lg" />
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="group relative py-1 text-sm font-medium tracking-wide text-zinc-300 transition-colors duration-200 hover:text-white whitespace-nowrap shrink-0"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 h-[1px] w-0 bg-white transition-all duration-200 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Zone 3: Search, Shopping Bag, Mobile Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search iPhone models"
              className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-300 transition-colors duration-200 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`Shopping bag with ${bagCount} items`}
              className="relative flex h-10 items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 text-sm font-medium text-white transition-colors duration-200 hover:border-white/25 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={1.75} />
              <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums">
                {bagCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-300 transition-colors duration-200 hover:bg-white/10 hover:text-white md:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#050505]/98 p-6 pt-8 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <BrandLogo className="text-lg" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-10 flex flex-col gap-2" aria-label="Mobile links">
              {NAV_LINKS.map((link, idx) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className="flex items-baseline justify-between border-b border-white/[0.06] py-4 font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight text-white transition-colors hover:text-zinc-300"
                >
                  <span>{link.label}</span>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-zinc-500">
                    0{idx + 1}
                  </span>
                </a>
              ))}
              <a
                href="#studio-3d"
                onClick={(e) => handleLinkClick(e, '#studio-3d')}
                className="flex items-baseline justify-between border-b border-white/[0.06] py-4 font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight text-white transition-colors hover:text-zinc-300"
              >
                <span>3D Studio</span>
                <span className="font-[family-name:var(--font-mono)] text-xs text-zinc-500">
                  05
                </span>
              </a>
            </nav>
          </div>

          <div className="space-y-4 border-t border-white/10 pt-6">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenSearch();
                }}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] text-sm font-medium text-white"
              >
                <Search className="h-4 w-4" />
                <span>Search Models</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBag();
                }}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-black"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Bag ({bagCount})</span>
              </button>
            </div>
            <p className="text-center text-xs text-zinc-500">
              iPLANET · Demonstration Flagship Showcase
            </p>
          </div>
        </div>
      )}
    </>
  );
};
