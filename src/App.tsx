import { useEffect, useMemo, useState } from 'react';
import { AodConfig, WallpaperCategory, WallpaperItem } from './types/wallx';
import { WALLPAPERS } from './data/wallpapers';
import { DOWNLOAD_PRESETS, exportWallpaperDownload } from './utils/proceduralArt';
import { loadUserWallpapers, saveUserWallpaper } from './utils/userWallpapersStorage';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { GalleryAspectMode, WallpaperGallery } from './components/WallpaperGallery';
import { WallpaperLightbox } from './components/WallpaperLightbox';
import { UploadWallpaperStudio } from './components/UploadWallpaperStudio';
import { AodStudio } from './components/AodStudio';
import { FullscreenAodOverlay } from './components/FullscreenAodOverlay';

const DEFAULT_AOD_CONFIG: AodConfig = {
  clockMode: 'digital',
  digitalStyle: 'editorial_stack',
  analogStyle: 'swiss_bauhaus',
  use24Hour: false,
  showSeconds: true,
  showDate: true,
  oledDrift: true,
  clockScale: 1.0,
  inkColor: 'white',
  backgroundMode: 'wallpaper',
  wallpaperId: 'liquid-obsidian',
  customImageUrl: null,
  backgroundDimming: 65,
  glassFrame: 'liquid_card',
  glassTint: 'crystal',
  glassOpacity: 36,
  glassBlur: 18,
  glassSheen: 70,
};

const STORAGE_AOD_KEY = 'wallx_aod_config_v1';

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<WallpaperCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [aspectMode, setAspectMode] = useState<GalleryAspectMode>('phone');
  const [lightboxWallpaper, setLightboxWallpaper] = useState<WallpaperItem | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [isFullscreenAod, setIsFullscreenAod] = useState(false);
  const [userWallpapers, setUserWallpapers] = useState<WallpaperItem[]>([]);

  const [aodConfig, setAodConfig] = useState<AodConfig>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_AOD_KEY);
      if (!raw) return DEFAULT_AOD_CONFIG;
      return { ...DEFAULT_AOD_CONFIG, ...(JSON.parse(raw) as Partial<AodConfig>) };
    } catch {
      return DEFAULT_AOD_CONFIG;
    }
  });

  useEffect(() => {
    loadUserWallpapers().then((items) => {
      if (items.length > 0) {
        setUserWallpapers(items);
      }
    });
  }, []);

  useEffect(() => {
    try {
      const toPersist: AodConfig = {
        ...aodConfig,
        customImageUrl: null,
        backgroundMode:
          aodConfig.backgroundMode === 'custom' ? 'wallpaper' : aodConfig.backgroundMode,
      };
      localStorage.setItem(STORAGE_AOD_KEY, JSON.stringify(toPersist));
    } catch {
      // Ignore storage quota errors
    }
  }, [aodConfig]);

  const allWallpapers = useMemo(
    () => [...userWallpapers, ...WALLPAPERS],
    [userWallpapers]
  );

  const filteredWallpapers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allWallpapers.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.artist.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [allWallpapers, selectedCategory, searchQuery]);

  const handleQuickDownload = async (wallpaper: WallpaperItem) => {
    setDownloadingId(wallpaper.id);
    try {
      const preset = aspectMode === 'desktop' ? DOWNLOAD_PRESETS[2] : DOWNLOAD_PRESETS[0];
      await exportWallpaperDownload(wallpaper, preset);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleAddUserWallpaper = (item: WallpaperItem) => {
    setUserWallpapers((prev) => [item, ...prev]);
    void saveUserWallpaper(item);
    setSelectedCategory('All');
    setSearchQuery('');
  };

  const handleSetAsAod = (wallpaper: WallpaperItem) => {
    // Ensure custom draft not yet added to collection can still be used in AOD
    if (wallpaper.isUserCreated && !allWallpapers.some((w) => w.id === wallpaper.id)) {
      if (wallpaper.sourceType === 'image' && wallpaper.imageUrl) {
        setAodConfig((prev) => ({
          ...prev,
          backgroundMode: 'custom',
          customImageUrl: wallpaper.imageUrl ?? null,
        }));
      } else {
        setUserWallpapers((prev) => [wallpaper, ...prev]);
        void saveUserWallpaper(wallpaper);
        setAodConfig((prev) => ({
          ...prev,
          backgroundMode: 'wallpaper',
          wallpaperId: wallpaper.id,
        }));
      }
    } else {
      setAodConfig((prev) => ({
        ...prev,
        backgroundMode: 'wallpaper',
        wallpaperId: wallpaper.id,
      }));
    }
    document.getElementById('aod-studio')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F4F4F5] flex flex-col">
      <Header onLaunchFullscreenAod={() => setIsFullscreenAod(true)} />

      <main className="flex-1">
        <HeroSection
          featuredWallpaper={WALLPAPERS[0]}
          totalEditionsCount={allWallpapers.length}
          heroAodConfig={aodConfig}
          onExploreGallery={() =>
            document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' })
          }
          onOpenAodStudio={() =>
            document.getElementById('aod-studio')?.scrollIntoView({ behavior: 'smooth' })
          }
          onOpenFeaturedLightbox={() => setLightboxWallpaper(WALLPAPERS[0])}
        />

        <WallpaperGallery
          wallpapers={filteredWallpapers}
          totalEditionsCount={allWallpapers.length}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          aspectMode={aspectMode}
          onAspectModeChange={setAspectMode}
          onOpenLightbox={setLightboxWallpaper}
          onQuickDownload={handleQuickDownload}
          onSetAsAod={handleSetAsAod}
          downloadingId={downloadingId}
        />

        <UploadWallpaperStudio
          nextEditionNumber={allWallpapers.length + 1}
          onAddWallpaper={handleAddUserWallpaper}
          onUseInAod={handleSetAsAod}
        />

        <AodStudio
          config={aodConfig}
          wallpapers={allWallpapers}
          onChangeConfig={setAodConfig}
          onResetConfig={() => setAodConfig(DEFAULT_AOD_CONFIG)}
          onEnterFullscreen={() => setIsFullscreenAod(true)}
        />
      </main>

      <footer className="border-t border-white/[0.08] py-8 mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display text-sm font-semibold text-zinc-200">WallX</span>
            <span aria-hidden="true">·</span>
            <span>High-Resolution Wallpapers, Device Upload &amp; Liquid Glass AOD StudioX</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-zinc-400">
            <span>© 2026 Dwijoraj Dutta</span>
            <span aria-hidden="true">·</span>
            <span>Created by Dwijoraj Dutta</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#gallery" className="hover:text-zinc-300 transition-colors">
              Wallpapers
            </a>
            <a href="#upload" className="hover:text-zinc-300 transition-colors">
              Upload
            </a>
            <a href="#aod-studio" className="hover:text-zinc-300 transition-colors">
              AOD StudioX
            </a>
            <button
              type="button"
              onClick={() => setIsFullscreenAod(true)}
              className="hover:text-zinc-300 transition-colors cursor-pointer"
            >
              Fullscreen Display
            </button>
          </div>
        </div>
      </footer>

      <WallpaperLightbox
        wallpaper={lightboxWallpaper}
        onClose={() => setLightboxWallpaper(null)}
        onUseInAod={handleSetAsAod}
      />

      <FullscreenAodOverlay
        isOpen={isFullscreenAod}
        config={aodConfig}
        wallpapers={allWallpapers}
        onClose={() => setIsFullscreenAod(false)}
      />
    </div>
  );
}
