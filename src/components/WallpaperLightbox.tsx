import React, { useEffect, useState } from 'react';
import { Check, Download, Heart, Monitor, Smartphone, Sparkles, X } from 'lucide-react';
import { DownloadPreset, WallpaperItem } from '../types/wallx';
import { DOWNLOAD_PRESETS, exportWallpaperDownload } from '../utils/proceduralArt';
import { WallpaperImage } from './WallpaperImage';

interface WallpaperLightboxProps {
  wallpaper: WallpaperItem | null;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onUseInAod: (wallpaper: WallpaperItem) => void;
}

type PreviewFit = 'raw' | 'phone' | 'desktop';

export const WallpaperLightbox: React.FC<WallpaperLightboxProps> = ({
  wallpaper,
  isSaved,
  onToggleSave,
  onClose,
  onUseInAod,
}) => {
  const [previewFit, setPreviewFit] = useState<PreviewFit>('phone');
  const [exportingPreset, setExportingPreset] = useState<string | null>(null);
  const [downloadedPreset, setDownloadedPreset] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    if (!wallpaper) return;
    setDownloadedPreset(null);
    setExportError(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [wallpaper, onClose]);

  if (!wallpaper) return null;

  const handleDownload = async (preset: DownloadPreset) => {
    setExportingPreset(preset.id);
    setExportError(null);
    try {
      await exportWallpaperDownload(wallpaper, preset);
      setDownloadedPreset(preset.id);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Unable to export wallpaper');
    } finally {
      setExportingPreset(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${wallpaper.title} high-resolution viewer`}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="relative w-full max-w-6xl bg-[#0D0D10] border border-white/12 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 max-h-[92vh]">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close wallpaper viewer"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-xl bg-black/65 hover:bg-black text-white border border-white/15 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B705]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: High-Resolution Preview Stage */}
        <div className="lg:col-span-7 bg-[#060608] p-5 sm:p-8 flex flex-col items-center justify-center min-h-[340px] sm:min-h-[480px] border-b lg:border-b-0 lg:border-r border-white/[0.08]">
          {/* Fit Mode Switcher */}
          <div className="flex items-center gap-1 p-1 bg-[#141418] border border-white/10 rounded-lg mb-5">
            <button
              type="button"
              onClick={() => setPreviewFit('phone')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                previewFit === 'phone' ? 'bg-white/15 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Phone Frame</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewFit('desktop')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                previewFit === 'desktop'
                  ? 'bg-white/15 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Laptop / PC</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewFit('raw')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                previewFit === 'raw' ? 'bg-white/15 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Full Art
            </button>
          </div>

          {/* Preview Container */}
          {previewFit === 'phone' && (
            <div className="w-[210px] sm:w-[250px] aspect-[9/19] rounded-[28px] p-2 bg-[#1B1B20] border border-white/20 shadow-2xl">
              <div className="w-full h-full rounded-[22px] overflow-hidden relative bg-black">
                <WallpaperImage wallpaper={wallpaper} className="w-full h-full object-cover" />
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-16 h-3.5 rounded-full bg-black/85 border border-white/10" />
              </div>
            </div>
          )}

          {previewFit === 'desktop' && (
            <div className="w-full max-w-lg">
              <div className="aspect-[16/10] rounded-xl p-2 bg-[#1B1B20] border border-white/20 shadow-2xl">
                <div className="w-full h-full rounded-lg overflow-hidden bg-black">
                  <WallpaperImage wallpaper={wallpaper} className="w-full h-full object-cover" />
                </div>
              </div>
              <div className="mx-auto w-28 h-2.5 bg-[#24242A] rounded-b-lg" />
              <div className="mx-auto w-44 h-1 bg-[#32323A] rounded-full" />
            </div>
          )}

          {previewFit === 'raw' && (
            <div className="w-full max-w-sm aspect-[9/16] max-h-[58vh] rounded-xl overflow-hidden border border-white/15">
              <WallpaperImage wallpaper={wallpaper} className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {/* Right: Metadata & Multi-Resolution Export */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            <p className="text-xs text-zinc-400">
              Edition {wallpaper.editionNumber} · {wallpaper.category} ·{' '}
              <span className="font-mono-tabular">{wallpaper.aspectHint}</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-2">
              {wallpaper.title}
            </h2>
            <p className="text-sm text-zinc-400 mt-1">By {wallpaper.artist}</p>

            <p className="text-sm leading-relaxed text-zinc-300 mt-5">{wallpaper.description}</p>

            {/* Palette Row */}
            <div className="mt-6 pt-5 border-t border-white/[0.08] flex items-center justify-between">
              <span className="text-xs text-zinc-400">Color Profile</span>
              <div className="flex items-center gap-2">
                {wallpaper.palette.map((hex) => (
                  <div key={hex} className="flex items-center gap-1.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/20"
                      style={{ backgroundColor: hex }}
                    />
                    <span className="font-mono-tabular text-xs text-zinc-400">{hex}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Resolution Download Options */}
            <div className="mt-6 pt-5 border-t border-white/[0.08]">
              <p className="text-xs font-medium text-zinc-300 mb-3">
                Download High-Resolution PNG
              </p>
              <div className="space-y-2.5">
                {DOWNLOAD_PRESETS.map((preset) => {
                  const isExporting = exportingPreset === preset.id;
                  const isDone = downloadedPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleDownload(preset)}
                      disabled={Boolean(exportingPreset)}
                      className="w-full px-4 py-3 rounded-xl bg-[#151519] hover:bg-[#1D1D23] border border-white/10 hover:border-[#F2B705]/50 flex items-center justify-between transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <div className="text-left">
                        <div className="text-sm font-medium text-white">{preset.label}</div>
                        <div className="font-mono-tabular text-xs text-zinc-400">
                          {preset.dimensions} px
                        </div>
                      </div>
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#F2B705] whitespace-nowrap shrink-0">
                        {isDone ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4" />
                            <span>{isExporting ? 'Rendering...' : 'Download'}</span>
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              {exportError && <p className="text-xs text-rose-400 mt-2">{exportError}</p>}
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="mt-6 pt-5 border-t border-white/[0.08] flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onUseInAod(wallpaper);
                onClose();
              }}
              className="flex-1 px-4 py-3 text-sm font-semibold text-[#050505] bg-[#F2B705] hover:bg-[#f5c438] rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Set as AOD Background</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(wallpaper.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save wallpaper'}
              className={`px-4 py-3 text-sm font-medium rounded-xl border flex items-center gap-2 transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-white/15 border-white/30 text-white'
                  : 'bg-[#151519] border-white/10 text-zinc-300 hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#F2B705] text-[#F2B705]' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
