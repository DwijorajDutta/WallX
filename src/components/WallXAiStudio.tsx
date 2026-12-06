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
  Wand2,
} from 'lucide-react';
import { AiWallpaperScene } from '../types/aiScene';
import { WallpaperCategory, WallpaperItem } from '../types/wallx';
import { DOWNLOAD_PRESETS, exportWallpaperDownload } from '../utils/proceduralArt';
import { WallpaperImage } from './WallpaperImage';

interface WallXAiStudioProps {
  nextEditionNumber: number;
  onAddWallpaper: (item: WallpaperItem) => void;
  onUseInAod: (item: WallpaperItem) => void;
}

type CreatorTab = 'ai' | 'upload';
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

const SAMPLE_PROMPTS = [
  'A solitary crimson Japanese torii gate standing in a misty indigo mountain lake beneath a glowing crescent moon',
  'Monumental desert sandstone canyon lit by a sharp golden noon sunbeam piercing into deep shadow',
  'Bioluminescent deep-sea coral arches glowing in warm amber and cyan across pitch-black ocean water',
];

function countWords(value: string): number {
  const trimmed = value.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export const WallXAiStudio: React.FC<WallXAiStudioProps> = ({
  nextEditionNumber,
  onAddWallpaper,
  onUseInAod,
}) => {
  const [tab, setTab] = useState<CreatorTab>('ai');
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget>('phone');

  const [wallpaperName, setWallpaperName] = useState('');
  const [artistName, setArtistName] = useState('');
  const [selectedStyle, setSelectedStyle] =
    useState<Exclude<WallpaperCategory, 'All'>>('Cosmic');
  const [prompt, setPrompt] = useState('');

  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [generatedScene, setGeneratedScene] = useState<AiWallpaperScene | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const nameWords = countWords(wallpaperName);
  const artistWords = countWords(artistName);
  const promptWords = countWords(prompt);

  const isNameValid = nameWords >= 1 && nameWords < 100;
  const isArtistValid = artistWords >= 1 && artistWords < 64;
  const isPromptValid = promptWords >= 1 && promptWords < 1000;

  const editionStr = String(nextEditionNumber).padStart(3, '0');

  const draftItem: WallpaperItem | null = useMemo(() => {
    const cleanTitle = wallpaperName.trim() || 'Untitled Edition';
    const cleanArtist = artistName.trim() || 'Guest Creator';

    if (tab === 'ai' && generatedScene) {
      return {
        id: `wallx-ai-${Date.now()}`,
        editionNumber: editionStr,
        title: cleanTitle,
        artist: cleanArtist,
        category: selectedStyle,
        resolutionLabel: '2160 × 3840',
        aspectHint: 'WallX.ai 4K',
        palette: generatedScene.palette?.length === 3
          ? generatedScene.palette
          : ['#0A0C12', '#F2B705', '#1F2937'],
        description: generatedScene.curatorialNote || prompt.trim(),
        sourceType: 'ai_scene',
        aiScene: generatedScene,
        isUserCreated: true,
      };
    }

    if (tab === 'upload' && uploadedImageUrl) {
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
    }

    return null;
  }, [
    tab,
    generatedScene,
    uploadedImageUrl,
    wallpaperName,
    artistName,
    selectedStyle,
    editionStr,
    prompt,
  ]);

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

  const handleGenerateAi = async () => {
    setErrorMsg(null);
    setAddedSuccess(false);

    if (!isNameValid) {
      setErrorMsg('Please enter a Wallpaper Name between 1 and 99 words.');
      return;
    }
    if (!isArtistValid) {
      setErrorMsg('Please enter an Artist Name between 1 and 63 words.');
      return;
    }
    if (!isPromptValid) {
      setErrorMsg('Please enter a prompt between 1 and 999 words.');
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch('/api/wallx-ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          artistName: artistName.trim(),
          wallpaperName: wallpaperName.trim(),
          style: selectedStyle,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'WallX.ai prompt generation requires the Node/Express backend with GEMINI_API_KEY. Static hosts like GitHub Pages support all 128 Editions, Device Uploads, and the AOD Studio.'
        );
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'WallX.ai failed to compose your wallpaper.');
      }
      if (!data.scene) {
        throw new Error('No visual blueprint returned from WallX.ai.');
      }

      setGeneratedScene(data.scene as AiWallpaperScene);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach WallX.ai.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublishToCollection = () => {
    setErrorMsg(null);
    if (!isNameValid) {
      setErrorMsg('Wallpaper Name must be between 1 and 99 words.');
      return;
    }
    if (!isArtistValid) {
      setErrorMsg('Artist Name must be between 1 and 63 words.');
      return;
    }
    if (!draftItem) {
      setErrorMsg(
        tab === 'ai'
          ? 'Generate a WallX.ai artwork first before adding to Collections.'
          : 'Upload an image file from your device first.'
      );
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
      id="wallx-ai"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 border-t border-white/[0.08]"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-[#F2B705] tracking-[0.04em]">
            Creator Studio · Edition #{editionStr} Next
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-white mt-1.5 text-balance">
            WallX.ai &amp; Custom Uploads
          </h2>
        </div>
        <p className="text-sm text-zinc-400 max-w-lg">
          Create an original artwork by describing your vision to WallX.ai, or upload your own
          image from your device to publish directly into the live Collections archive.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Creation / Upload Form */}
        <div className="lg:col-span-6 bg-[#0B0B0E] border border-white/10 rounded-2xl p-5 sm:p-7 space-y-5">
          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Wallpaper creation mode"
            className="grid grid-cols-2 gap-1.5 p-1 bg-[#141418] border border-white/10 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'ai'}
              onClick={() => {
                setTab('ai');
                setErrorMsg(null);
                setAddedSuccess(false);
              }}
              className={`py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'ai'
                  ? 'bg-[#F2B705] text-[#050505] font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Wand2 className="w-4 h-4" aria-hidden="true" />
              <span>Create with WallX.ai</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'upload'}
              onClick={() => {
                setTab('upload');
                setErrorMsg(null);
                setAddedSuccess(false);
              }}
              className={`py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'upload'
                  ? 'bg-[#F2B705] text-[#050505] font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Upload from Device</span>
            </button>
          </div>

          {/* Required Metadata Fields (Artist < 64 words, Name < 100 words, Style) */}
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

          {/* Style Selector from Existing Styles */}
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

          {/* Mode-Specific Content */}
          {tab === 'ai' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="wallx-ai-prompt" className="text-xs font-medium text-zinc-300">
                  AI Prompt (under 1000 words)
                </label>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    promptWords >= 1000 ? 'text-rose-400' : 'text-zinc-500'
                  }`}
                >
                  {promptWords} / 999 words
                </span>
              </div>
              <textarea
                id="wallx-ai-prompt"
                rows={4}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  setAddedSuccess(false);
                }}
                placeholder="Describe the scene, atmosphere, colors, architecture, or landscape you want WallX.ai to compose..."
                className="w-full px-3.5 py-3 text-sm bg-[#131317] text-white placeholder-zinc-500 border border-white/10 rounded-xl focus:outline-none focus:border-[#F2B705] resize-y"
              />

              {/* Quick Sample Inspiration Links (Unboxed text links) */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                <span>Try a prompt:</span>
                {SAMPLE_PROMPTS.map((sample, idx) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setPrompt(sample)}
                    className="text-zinc-300 hover:text-[#F2B705] underline underline-offset-4 cursor-pointer"
                  >
                    Example {idx + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleGenerateAi}
                disabled={isGenerating}
                className="w-full mt-2 px-5 py-3 text-sm font-semibold text-[#050505] bg-[#F2B705] hover:bg-[#f5c438] disabled:opacity-60 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>{isGenerating ? 'Composing with WallX.ai...' : 'Generate Wallpaper with AI'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <span className="text-xs font-medium text-zinc-300 block">
                Select Wallpaper Image from Device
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
          )}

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
              className="flex-1 px-5 py-3 text-sm font-semibold text-white bg-white/12 hover:bg-white/20 disabled:opacity-40 border border-white/15 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {addedSuccess ? (
                <>
                  <Check className="w-4 h-4 text-[#F2B705]" aria-hidden="true" />
                  <span>Added as Edition #{editionStr}</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-[#F2B705]" aria-hidden="true" />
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

          <div className="min-h-[380px] sm:min-h-[430px] flex flex-col items-center justify-center">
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
                  Live Canvas Preview
                </p>
                <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                  {tab === 'ai'
                    ? 'Enter a Wallpaper Name, Artist Name, Style, and Prompt under 1000 words, then generate to preview your artwork.'
                    : 'Choose an image file from your device alongside a Wallpaper Name, Artist Name, and Style.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
