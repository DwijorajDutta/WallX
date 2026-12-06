import React, { useEffect, useState } from 'react';
import { Download, Heart, Monitor, Search, Smartphone, Sparkles } from 'lucide-react';
import { WallpaperCategory, WallpaperItem } from '../types/wallx';
import { WallpaperImage } from './WallpaperImage';

export type GalleryAspectMode = 'phone' | 'desktop';

interface WallpaperGalleryProps {
  wallpapers: WallpaperItem[];
  totalEditionsCount: number;
  selectedCategory: WallpaperCategory | 'Saved';
  onSelectCategory: (category: WallpaperCategory | 'Saved') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  aspectMode: GalleryAspectMode;
  onAspectModeChange: (mode: GalleryAspectMode) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onOpenLightbox: (wallpaper: WallpaperItem) => void;
  onQuickDownload: (wallpaper: WallpaperItem) => void;
  onSetAsAod: (wallpaper: WallpaperItem) => void;
  downloadingId: string | null;
}

const CATEGORIES: Array<WallpaperCategory | 'Saved'> = [
  'All',
  'Architectural',
  'Landscape',
  'Sculptural',
  'Botanical',
  'Geometric',
  'Minimalist',
  'Cosmic',
  'Kinetic',
  'Chromatic',
  'Organic',
  'Saved',
];

const PAGE_SIZE = 24;

export const WallpaperGallery: React.FC<WallpaperGalleryProps> = ({
  wallpapers,
  totalEditionsCount,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  aspectMode,
  onAspectModeChange,
  savedIds,
  onToggleSave,
  onOpenLightbox,
  onQuickDownload,
  onSetAsAod,
  downloadingId,
}) => {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, searchQuery]);

  const displayedWallpapers = wallpapers.slice(0, visibleCount);
  const remainingCount = Math.max(0, wallpapers.length - displayedWallpapers.length);

  return (
    <section
      id="gallery"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14"
    >
      {/* Editorial Section Title */}
      <div id="collections" className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-[#F2B705] tracking-[0.04em]">
            High-Resolution Wallpaper Archive · {totalEditionsCount} Editions
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-white mt-1.5 text-balance">
            Curated Editions for Phone &amp; Desktop
          </h2>
        </div>
        <p className="text-sm text-zinc-400 max-w-md">
          Preview every artwork in 9:16 mobile portrait or 16:9 widescreen desktop aspect, export in
          4K PNG, or send directly into the Always-On Display studio.
        </p>
      </div>

      {/* Workspace Filter & Device Aspect Toolbar */}
      <div className="flex flex-col gap-4 pb-6 border-b border-white/[0.08]">
        {/* Style Filter Tabs */}
        <div
          role="tablist"
          aria-label="Wallpaper collection styles"
          className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap pb-1 sm:pb-0"
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            const label = cat === 'Saved' ? `Saved (${savedIds.length})` : cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(cat)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B705] ${
                  isActive
                    ? 'bg-[#F2B705] text-[#050505] font-semibold'
                    : 'bg-[#121215] text-zinc-400 hover:text-white border border-white/[0.06]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Search + Count + Device Preview Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-zinc-400 font-mono-tabular">
            Showing {displayedWallpapers.length} of {wallpapers.length} matching editions
          </p>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search title, style, or artist..."
                aria-label="Search wallpapers by title, style, or artist"
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#121215] text-white placeholder-zinc-500 border border-white/10 rounded-lg focus:outline-none focus:border-[#F2B705]"
              />
            </div>

            <div
              role="group"
              aria-label="Grid aspect ratio preview"
              className="flex items-center p-1 bg-[#121215] border border-white/10 rounded-lg shrink-0"
            >
              <button
                type="button"
                onClick={() => onAspectModeChange('phone')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  aspectMode === 'phone'
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Phone 9:16</span>
              </button>
              <button
                type="button"
                onClick={() => onAspectModeChange('desktop')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  aspectMode === 'desktop'
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Laptop 16:9</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {wallpapers.length === 0 ? (
        <div className="py-20 text-center border border-white/[0.06] rounded-2xl bg-[#0D0D10] mt-8 px-6">
          <p className="font-display text-lg font-medium text-white">
            No wallpapers match this view
          </p>
          <p className="text-sm text-zinc-400 mt-1.5">
            {selectedCategory === 'Saved'
              ? 'Save any artwork with the heart icon to build your personal collection.'
              : 'Try clearing your search filter or switching back to All editions.'}
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('All');
              onSearchChange('');
            }}
            className="mt-5 px-4 py-2 text-xs font-semibold text-[#050505] bg-[#F2B705] hover:bg-[#f5c438] rounded-lg cursor-pointer"
          >
            Show All Editions
          </button>
        </div>
      ) : (
        <>
          <div
            className={`mt-8 grid gap-6 ${
              aspectMode === 'phone'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
            }`}
          >
            {displayedWallpapers.map((item) => {
              const isSaved = savedIds.includes(item.id);
              const isDownloading = downloadingId === item.id;
              return (
                <article key={item.id} className="group flex flex-col">
                  {/* Media Container */}
                  <div
                    className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#111114] ${
                      aspectMode === 'phone' ? 'aspect-[9/14]' : 'aspect-[16/10]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(item)}
                      aria-label={`Inspect ${item.title} wallpaper`}
                      className="w-full h-full block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B705]"
                    >
                      <WallpaperImage
                        wallpaper={item}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </button>

                    {/* Top-Right Save Button */}
                    <button
                      type="button"
                      onClick={() => onToggleSave(item.id)}
                      aria-label={
                        isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`
                      }
                      className={`absolute top-3 right-3 w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-md border transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-[#F2B705] border-[#F2B705] text-[#050505]'
                          : 'bg-black/50 border-white/15 text-white hover:bg-black/75'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>

                    {/* Bottom Hover/Touch Action Bar */}
                    <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex items-center justify-between gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-200">
                      <button
                        type="button"
                        onClick={() => onSetAsAod(item)}
                        className="px-3 py-2 text-xs font-medium text-white bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#F2B705]" aria-hidden="true" />
                        <span>Use in AOD</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onQuickDownload(item)}
                        disabled={isDownloading}
                        className="px-3 py-2 text-xs font-semibold text-[#050505] bg-[#F2B705] hover:bg-[#f5c438] disabled:opacity-60 rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isDownloading ? 'Exporting...' : 'Download'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Clean Unboxed Metadata (Zero-Pill Discipline) */}
                  <div className="pt-3.5 px-0.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenLightbox(item)}
                        className="font-display text-base font-medium text-white hover:text-[#F2B705] transition-colors truncate block text-left cursor-pointer"
                      >
                        {item.editionNumber}. {item.title}
                      </button>
                      <p className="text-xs text-zinc-400 mt-1 truncate">
                        <span>{item.artist}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono-tabular">{item.resolutionLabel}</span>
                      </p>
                    </div>

                    {/* Subtle Color Palette Swatches */}
                    <div className="flex items-center gap-1 pt-1 shrink-0" aria-hidden="true">
                      {item.palette.map((hex) => (
                        <span
                          key={hex}
                          className="w-2.5 h-2.5 rounded-full border border-white/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Load More / Show All Pagination */}
          {remainingCount > 0 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="px-5 py-2.5 text-sm font-semibold text-[#050505] bg-[#F2B705] hover:bg-[#f5c438] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Load {Math.min(PAGE_SIZE, remainingCount)} More ({remainingCount} remaining)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(wallpapers.length)}
                className="px-5 py-2.5 text-sm font-medium text-zinc-200 hover:text-white bg-[#121215] hover:bg-[#19191E] border border-white/15 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Show All {wallpapers.length}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};
