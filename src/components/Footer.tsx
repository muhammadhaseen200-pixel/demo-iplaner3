import React from 'react';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { IPhoneModel } from '../types/product';

interface FooterProps {
  products: IPhoneModel[];
  onSelectProduct: (product: IPhoneModel) => void;
}

export const Footer: React.FC<FooterProps> = ({ products, onSelectProduct }) => {
  const scrollTo = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-white/[0.08] bg-[#000000] pt-16 pb-12 text-zinc-400">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="grid grid-cols-1 gap-12 border-b border-white/[0.08] pb-14 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo className="text-lg" />
            <p className="max-w-xs text-sm leading-relaxed text-zinc-400">
              A flagship digital demonstration showroom dedicated to architectural minimalism, interactive 3D inspection, and verified iPhone clarity.
            </p>
            <div className="pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Phone Store Demo Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-zinc-300 transition-colors hover:border-white/35 hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Home', href: '#home' },
                { label: 'Collection', href: '#collection' },
                { label: '3D Studio', href: '#studio-3d' },
                { label: 'Compare', href: '#compare' },
                { label: 'About', href: '#about' },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(link.href);
                    }}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Products Column */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
              Collection
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm">
              {products.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(p)}
                    className="text-left transition-colors hover:text-white cursor-pointer"
                  >
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Demo Contact Column */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
              Demo Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                <span>Qurum Boulevard, Muscat, Oman (Demo Address)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-zinc-500" />
                <span className="font-[family-name:var(--font-mono)] text-xs">+968 2400 0000 (Demo)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-zinc-500" />
                <span>concierge@phonestore-demo.example</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Demo Store Disclaimer */}
        <div className="mt-8 flex flex-col justify-between gap-4 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Phone Store Flagship Showcase. All rights reserved.</p>
          <p className="max-w-xl sm:text-right">
            DEMO STORE DISCLAIMER: This is a non-commercial demonstration website. Not affiliated with Apple Inc. or any authorised Apple reseller. Prices in OMR are illustrative only.
          </p>
        </div>
      </div>
    </footer>
  );
};
