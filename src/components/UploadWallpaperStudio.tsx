import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Image as ImageIcon,
  Laptop,
  Plus,
  Smartphone,
  Sparkles,
  Upload,
} from 'lucide-react';
import { WallpaperCategory, WallpaperItem } from '../types/wallx';
import { DOWNLOAD_PRESETS, exportWallpaperDownload } from '../utils/proceduralArt';
import { WallpaperImage } from './WallpaperImage';

interface UploadWallpaperStudioProps {
  nextEditionNumber: number;
  onAddWallpaper: (item: WallpaperItem) => void;
  onUseInAod: (item: WallpaperItem) => void;
}

type PreviewTarget = 'phone' | 'desktop';

const EXISTING_STYLES: Array<Exclude<WallpaperCategory, 'All'>> = [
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
];

function countWords(value: string): number {
  const trimmed = value.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export const UploadWallpaperStudio: React.FC<UploadWallpaperStudioProps> = ({
  nextEditionNumber,
  onAddWallpaper,
  onUseInAod,
}) => {
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget>('phone');
  const [wallpaperName, setWallpaperName] = useState('');
  const [artistName, setArtistName] = useState('');
  const [selectedStyle, setSelectedStyle] =
    useState<Exclude<WallpaperCategory, 'All'>>('Architectural');

  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const nameWords = countWords(wallpaperName);
  const artistWords = countWords(artistName);

  const isNameValid = nameWords >= 1 && nameWords < 100;
  const isArtistValid = artistWords >= 1 && artistWords < 64;

  const editionStr = String(nextEditionNumber).padStart(3, '0');

  const draftItem: WallpaperItem | null = useMemo(() => {
    if (!uploadedImageUrl) return null;
    const cleanTitle = wallpaperName.trim() || 'Untitled Edition';
    const cleanArtist = artistName.trim() || 'Guest Creator';

    return {
      id: `wallx-upload-${Date.now()}`,
      editionNumber: editionStr,
      title: cleanTitle,
      artist: cleanArtist,
      category: selectedStyle,
      resolutionLabel: 'Device Upload',
      aspectHint: 'Custom',
      palette: ['#0B0B0E', '#F2B705', '#27272A'],
      description: `Uploaded from device by ${cleanArtist} in ${selectedStyle} style.`,
      sourceType: 'image',
      imageUrl: uploadedImageUrl,
      isUserCreated: true,
    };
  }, [uploadedImageUrl, wallpaperName, artistName, selectedStyle, editionStr]);

  const handleFileSelect = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    setErrorMsg(null);
    setAddedSuccess(false);
    setUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublishToCollection = () => {
    setErrorMsg(null);
    if (!isNameValid) {
      setErrorMsg('Please enter a Wallpaper Name between 1 and 99 words.');
      return;
    }
    if (!isArtistValid) {
      setErrorMsg('Please enter an Artist Name between 1 and 63 words.');
      return;
    }
    if (!draftItem) {
      setErrorMsg('Please upload an image file from your device first.');
      return;
    }

    onAddWallpaper({
      ...draftItem,
      id: `user-${Date.now()}`,
      title: wallpaperName.trim(),
      artist: artistName.trim(),
    });
    setAddedSuccess(true);
  };

  const handleExportDraft = async () => {
    if (!draftItem) return;
    setIsExporting(true);
    try {
      const preset = previewTarget === 'desktop' ? DOWNLOAD_PRESETS[2] : DOWNLOAD_PRESETS[0];
      await exportWallpaperDownload(draftItem, preset);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section
      id="upload"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 border-t border-white/[0.08]"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-[#F2B705] tracking-[0.04em]">
            Community Submissions · Edition #{editionStr} Next
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-white mt-1.5 text-balance">
            Upload Your Own Wallpaper
          </h2>
        </div>
        <p className="text-sm text-zinc-400 max-w-lg">
          Upload an original artwork or photograph from your phone, laptop, or desktop to publish
          into the live WallX Collections gallery and pair it with AOD StudioX.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Upload & Metadata Form */}
        <div className="lg:col-span-6 bg-[#0B0B0E] border border-white/10 rounded-2xl p-5 sm:p-7 space-y-5">
          {/* Metadata Fields (Artist < 64 words, Wallpaper Name < 100 words, Style) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="wallx-wallpaper-name" className="text-xs font-medium text-zinc-300">
                  Wallpaper Name
                </label>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    nameWords >= 100 ? 'text-rose-400' : 'text-zinc-500'
                  }`}
                >
                  {nameWords} / 99 words
                </span>
              </div>
              <input
                id="wallx-wallpaper-name"
                type="text"
                value={wallpaperName}
                onChange={(e) => {
                  setWallpaperName(e.target.value);
                  setAddedSuccess(false);
                }}
                placeholder="e.g. Crimson Torii Dawn"
                className="w-full px-3.5 py-2.5 text-sm bg-[#131317] text-white placeholder-zinc-500 border border-white/10 rounded-xl focus:outline-none focus:border-[#F2B705]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="wallx-artist-name" className="text-xs font-medium text-zinc-300">
                  Artist Name
                </label>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    artistWords >= 64 ? 'text-rose-400' : 'text-zinc-500'
                  }`}
                >
                  {artistWords} / 63 words
                </span>
              </div>
              <input
                id="wallx-artist-name"
                type="text"
                value={artistName}
                onChange={(e) => {
                  setArtistName(e.target.value);
                  setAddedSuccess(false);
                }}
                placeholder="e.g. Elena Rostova"
                className="w-full px-3.5 py-2.5 text-sm bg-[#131317] text-white placeholder-zinc-500 border border-white/10 rounded-xl focus:outline-none focus:border-[#F2B705]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="wallx-style-select" className="text-xs font-medium text-zinc-300 block mb-1.5">
              Style (from Existing Collections)
            </label>
            <select
              id="wallx-style-select"
              value={selectedStyle}
              onChange={(e) => {
                setSelectedStyle(e.target.value as Exclude<WallpaperCategory, 'All'>);
                setAddedSuccess(false);
              }}
              className="w-full px-3.5 py-2.5 text-sm bg-[#131317] text-white border border-white/10 rounded-xl focus:outline-none focus:border-[#F2B705]"
            >
              {EXISTING_STYLES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Device Upload Zone */}
          <div className="space-y-2.5">
            <span className="text-xs font-medium text-zinc-300 block">
              Upload Wallpaper from Device
            </span>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileSelect(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className="border border-dashed border-white/20 hover:border-[#F2B705]/60 rounded-2xl p-8 text-center bg-[#121216] transition-colors cursor-pointer"
            >
              <Upload className="w-6 h-6 text-[#F2B705] mx-auto mb-2.5" aria-hidden="true" />
              <p className="text-sm font-medium text-white">
                {uploadedFileName || 'Click or drop an image file here'}
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Supports PNG, JPG, and WebP from your phone, laptop, or desktop
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
                className="hidden"
                aria-label="Upload wallpaper image from device"
              />
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs sm:text-sm text-rose-400">
              {errorMsg}
            </p>
          )}

          {/* Publish to Collection CTA */}
          <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handlePublishToCollection}
              disabled={!draftItem}
              className="flex-1 px-5 py-3 text-sm font-semibold text-[#050505] bg-[#F2B705] hover:bg-[#f5c438] disabled:opacity-40 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {addedSuccess ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Added as Edition #{editionStr}</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add to WallX Collections</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Live Preview Stage */}
        <div className="lg:col-span-6 bg-[#0B0B0E] border border-white/10 rounded-2xl p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-white/[0.08]">
            <div className="flex items-center gap-1 p-1 bg-[#141418] border border-white/10 rounded-lg">
              <button
                type="button"
                onClick={() => setPreviewTarget('phone')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer ${
                  previewTarget === 'phone'
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Phone</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewTarget('desktop')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer ${
                  previewTarget === 'desktop'
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Laptop className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Laptop / PC</span>
              </button>
            </div>

            {draftItem && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUseInAod(draftItem)}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F2B705]" aria-hidden="true" />
                  <span>Use in AOD</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportDraft}
                  disabled={isExporting}
                  className="px-3 py-1.5 text-xs font-semibold text-[#050505] bg-[#F2B705] hover:bg-[#f5c438] rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isExporting ? 'Exporting...' : 'Download 4K'}</span>
                </button>
              </div>
            )}
          </div>

          <div className="min-h-[380px] sm:min-h-[420px] flex flex-col items-center justify-center">
            {draftItem ? (
              <>
                {previewTarget === 'phone' ? (
                  <div className="w-[210px] sm:w-[235px] aspect-[9/19] rounded-[32px] p-2 bg-[#1B1B21] border border-white/20 shadow-2xl">
                    <div className="w-full h-full rounded-[24px] overflow-hidden bg-black">
                      <WallpaperImage
                        wallpaper={draftItem}
                        previewWidth={540}
                        previewHeight={1080}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-full max-w-md">
                    <div className="aspect-[16/10] rounded-xl p-2 bg-[#1B1B21] border border-white/20 shadow-2xl">
                      <div className="w-full h-full rounded-lg overflow-hidden bg-black">
                        <WallpaperImage
                          wallpaper={draftItem}
                          previewWidth={960}
                          previewHeight={600}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <div className="mx-auto w-24 h-2 bg-[#24242A] rounded-b-lg" />
                    <div className="mx-auto w-40 h-1 bg-[#32323A] rounded-full" />
                  </div>
                )}

                <div className="mt-5 text-center max-w-md">
                  <p className="font-display text-base font-medium text-white">
                    {draftItem.title}
                  </p>
                  <p className="text-xs text-zinc-400 mt-1">
                    {draftItem.artist} · {draftItem.category}
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center max-w-xs px-4">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center mx-auto mb-3">
                  <ImageIcon className="w-5 h-5 text-zinc-400" aria-hidden="true" />
                </div>
                <p className="font-display text-base font-medium text-zinc-200">
                  Live Device Preview
                </p>
                <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                  Choose an image file from your device alongside a Wallpaper Name, Artist Name,
                  and Style to preview and publish it.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
