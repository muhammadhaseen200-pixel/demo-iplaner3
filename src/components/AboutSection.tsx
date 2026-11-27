import React from 'react';
import { ShieldAlert } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section
      id="about"
      className="relative border-t border-white/[0.06] bg-[#000000] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Editorial Headline Column */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-zinc-400">
              The Philosophy
            </p>
            <h2
              className="mt-4 font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.06] tracking-tight text-silver-gradient sm:text-5xl lg:text-6xl"
              style={{ textWrap: 'balance' }}
            >
              NOT JUST A STORE.
              <br />
              A BETTER WAY TO DISCOVER.
            </h2>
          </div>

          {/* Narrative & Explicit Demo Disclosure Column */}
          <div className="lg:col-span-5 space-y-6">
            <p className="text-base leading-relaxed text-zinc-300">
              Phone Store reimagines how flagship mobile hardware is explored online. Stripping away visual clutter and retail noise, every device is presented in calibrated studio darkness—paired with tactile 3D inspection, honest verified specifications, and effortless comparison.
            </p>
            <p className="text-sm leading-relaxed text-zinc-400">
              From the precision-milled frame of the iPhone 18 Pro Max and foldable iPhone Duo to the clean anodized balance of iPhone 11, Phone Store is crafted as a digital architectural gallery built for unhurried discovery.
            </p>

            {/* Clear Demonstration Disclaimer */}
            <div className="border border-white/12 bg-[#0B0B0D] p-5">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" strokeWidth={1.75} />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
                    Demonstration Storefront Notice
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    Phone Store is an independent demonstration showcase created for design and interactive engineering exhibition. This website is <strong className="font-medium text-zinc-200">not</strong> an official Apple website and is <strong className="font-medium text-zinc-200">not</strong> an Apple Authorised Reseller. All OMR pricing, stock availability labels, and checkout flows are simulated demonstration data.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
