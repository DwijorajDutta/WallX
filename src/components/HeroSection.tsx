import React from 'react';
import { ArrowDownRight, Maximize2 } from 'lucide-react';
import { AodConfig, WallpaperItem } from '../types/wallx';
import { WallpaperImage } from './WallpaperImage';
import { AodClockRenderer } from './AodClockRenderer';

interface HeroSectionProps {
  featuredWallpaper: WallpaperItem;
  totalEditionsCount: number;
  heroAodConfig: AodConfig;
  onExploreGallery: () => void;
  onOpenAodStudio: () => void;
  onOpenFeaturedLightbox: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredWallpaper,
  totalEditionsCount,
  heroAodConfig,
  onExploreGallery,
  onOpenAodStudio,
  onOpenFeaturedLightbox,
}) => {
  return (
    <section id="top" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-12 pb-8">
      {/* Split-screen Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left Column: Editorial Typographic Hierarchy */}
        <div className="lg:col-span-7 flex flex-col justify-between py-2 sm:py-4">
          <div className="space-y-6">
            <p className="text-xs sm:text-sm font-medium tracking-[0.04em] text-zinc-400">
              Edition 001 – {String(totalEditionsCount).padStart(3, '0')} · Curated for Phones,
              Laptops &amp; Desktops
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-tight leading-[1.05] text-white text-balance max-w-2xl">
              Artistic canvases for every screen you carry.
            </h1>

            <p className="text-base sm:text-[17px] leading-[1.65] text-zinc-300 max-w-xl">
              Discover museum-grade photographic and generative wallpapers engineered in crisp 4K for
              phones and widescreen displays. Pair any canvas with a customizable Liquid Glass
              Always-On Display clock and run it fullscreen.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-8">
            <button
              type="button"
              onClick={onExploreGallery}
              className="px-6 py-3 text-sm font-semibold text-[#050505] bg-[#F2B705] hover:bg-[#f5c438] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Explore Wallpapers</span>
              <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenAodStudio}
              className="px-6 py-3 text-sm font-medium text-zinc-200 hover:text-white border border-white/15 hover:border-white/30 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B705]"
            >
              <Maximize2 className="w-4 h-4 text-[#F2B705]" aria-hidden="true" />
              <span>Customize AOD Clock</span>
            </button>
          </div>
        </div>

        {/* Right Column: Matching-height Featured Art + Live Liquid Glass AOD Preview */}
        <div className="lg:col-span-5 flex">
          <div className="relative w-full min-h-[380px] sm:min-h-[460px] lg:h-full rounded-2xl overflow-hidden border border-white/10 bg-[#101013] group">
            <WallpaperImage
              wallpaper={featuredWallpaper}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/25 pointer-events-none" />

            {/* Live Miniature Liquid Glass AOD Preview Floating Inside */}
            <div className="absolute inset-0 flex items-center justify-center p-6 pointer-events-none">
              <div className="scale-90 sm:scale-100">
                <AodClockRenderer config={heroAodConfig} compact />
              </div>
            </div>

            {/* Bottom Caption Overlay */}
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs text-zinc-300 tracking-[0.02em]">
                  {featuredWallpaper.artist} · {featuredWallpaper.category} ·{' '}
                  <span className="font-mono-tabular">{featuredWallpaper.resolutionLabel}</span>
                </p>
                <p className="font-display text-lg font-medium text-white mt-0.5">
                  {featuredWallpaper.title}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenFeaturedLightbox}
                className="px-4 py-2 text-xs font-medium text-white bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/20 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Inspect 4K
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column editorial metrics strip below the hero split */}
      <div className="mt-10 sm:mt-12 border-y border-white/[0.08] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
        <div className="py-5 pr-4 lg:px-6 lg:first:pl-0">
          <div className="font-display font-mono-tabular text-2xl sm:text-3xl font-semibold text-white">
            {totalEditionsCount} Editions
          </div>
          <div className="text-xs sm:text-sm text-zinc-400 mt-1">
            Photographic &amp; procedural fine art
          </div>
        </div>
        <div className="py-5 pl-4 lg:px-6">
          <div className="font-display font-mono-tabular text-2xl sm:text-3xl font-semibold text-white">
            4K Exports
          </div>
          <div className="text-xs sm:text-sm text-zinc-400 mt-1">
            2160×3840 phone &amp; 3840×2160 desktop
          </div>
        </div>
        <div className="py-5 pr-4 lg:px-6">
          <div className="font-display font-mono-tabular text-2xl sm:text-3xl font-semibold text-white">
            9 Clock Faces
          </div>
          <div className="text-xs sm:text-sm text-zinc-400 mt-1">
            5 digital &amp; 4 analog horology dials
          </div>
        </div>
        <div className="py-5 pl-4 lg:px-6 lg:last:pr-0">
          <div className="font-display font-mono-tabular text-2xl sm:text-3xl font-semibold text-white">
            Liquid Glass
          </div>
          <div className="text-xs sm:text-sm text-zinc-400 mt-1">
            Live transparency, blur &amp; specular sheen
          </div>
        </div>
      </div>
    </section>
  );
};
