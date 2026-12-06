import React, { useRef, useState } from 'react';
import {
  Clock,
  Droplets,
  Image as ImageIcon,
  Laptop,
  Maximize2,
  Monitor,
  RotateCcw,
  Smartphone,
  Upload,
} from 'lucide-react';
import {
  AnalogClockStyle,
  AodBackgroundMode,
  AodConfig,
  AodPreviewFrame,
  DigitalClockStyle,
  GlassFrameMode,
  InkColorId,
  WallpaperCategory,
  WallpaperItem,
} from '../types/wallx';
import { AodBackgroundCanvas } from './AodBackgroundCanvas';
import { AodClockRenderer } from './AodClockRenderer';
import { WallpaperImage } from './WallpaperImage';

interface AodStudioProps {
  config: AodConfig;
  wallpapers: WallpaperItem[];
  onChangeConfig: (updater: (prev: AodConfig) => AodConfig) => void;
  onResetConfig: () => void;
  onEnterFullscreen: () => void;
}

type StudioTab = 'clock' | 'background' | 'glass';

const DIGITAL_OPTIONS: Array<{ id: DigitalClockStyle; label: string; sample: string }> = [
  { id: 'editorial_stack', label: 'Editorial Stack', sample: '09 / 41' },
  { id: 'chrono_split', label: 'Chrono Split', sample: '09:41' },
  { id: 'outline_hollow', label: 'Outline Hollow', sample: '09:41' },
  { id: 'matrix_mono', label: 'Matrix Mono', sample: '09:41:28' },
  { id: 'minimal_horizon', label: 'Minimal Horizon', sample: '09 | 41' },
  { id: 'dual_timezone', label: 'Dual Timezone', sample: '09:41 · UTC' },
  { id: 'vertical_pillar', label: 'Vertical Pillar', sample: '09 — 41' },
  { id: 'typography_bold', label: 'Bold Asymmetric', sample: '09 41' },
];

const ANALOG_OPTIONS: Array<{ id: AnalogClockStyle; label: string; detail: string }> = [
  { id: 'swiss_bauhaus', label: 'Swiss Bauhaus', detail: 'Baton indices' },
  { id: 'observatory_minimal', label: 'Observatory', detail: 'Concentric dial' },
  { id: 'brutalist_dial', label: 'Brutalist Dial', detail: '12 / 3 / 6 / 9' },
  { id: 'solar_horizon', label: 'Solar Horizon', detail: '60-tick ring' },
  { id: 'regulator_split', label: 'Regulator Split', detail: 'Twin sub-dials' },
  { id: 'skeleton_compass', label: 'Skeleton Compass', detail: 'N / E / S / W' },
  { id: 'sunburst_chronograph', label: 'Sunburst Chrono', detail: '24-ray & 60 track' },
];

const GLASS_FRAME_OPTIONS: Array<{ id: GlassFrameMode; label: string }> = [
  { id: 'frameless', label: 'Frameless' },
  { id: 'liquid_card', label: 'Liquid Card' },
  { id: 'crystal_dial', label: 'Crystal Dial' },
  { id: 'full_veil', label: 'Full Veil' },
];

const INK_SWATCHES: Array<{ id: InkColorId; label: string; color: string }> = [
  { id: 'white', label: 'Pure White', color: '#FFFFFF' },
  { id: 'champagne', label: 'Champagne', color: '#F3E5C8' },
  { id: 'amber', label: 'Amber Gold', color: '#F2B705' },
  { id: 'ice', label: 'Ice Slate', color: '#DCE8F5' },
  { id: 'graphite', label: 'Graphite Dark', color: '#18181B' },
];

export const AodStudio: React.FC<AodStudioProps> = ({
  config,
  wallpapers,
  onChangeConfig,
  onResetConfig,
  onEnterFullscreen,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('clock');
  const [previewFrame, setPreviewFrame] = useState<AodPreviewFrame>('phone');
  const [bgStyleFilter, setBgStyleFilter] = useState<WallpaperCategory>('All');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredBgWallpapers =
    bgStyleFilter === 'All'
      ? wallpapers
      : wallpapers.filter((wp) => wp.category === bgStyleFilter);

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const resultUrl = reader.result;
        onChangeConfig((prev) => ({
          ...prev,
          backgroundMode: 'custom',
          customImageUrl: resultUrl,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section
      id="aod-studio"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 border-t border-white/[0.08]"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-[#F2B705] tracking-[0.04em]">
            Always-On Display Customizer
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-white mt-1.5 text-balance">
            AOD StudioX &amp; Liquid Glass Optics
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onResetConfig}
            className="px-4 py-2.5 text-xs font-medium text-zinc-300 hover:text-white bg-[#141418] border border-white/10 rounded-xl flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={onEnterFullscreen}
            className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#050505] bg-[#F2B705] hover:bg-[#f5c438] rounded-xl flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Maximize2 className="w-4 h-4" aria-hidden="true" />
            <span>Keep Displaying Fullscreen</span>
          </button>
        </div>
      </div>

      {/* Studio Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Live AOD Stage */}
        <div className="lg:col-span-7 bg-[#0B0B0E] border border-white/10 rounded-2xl p-4 sm:p-6">
          {/* Stage Top Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-white/[0.08]">
            <div
              role="group"
              aria-label="AOD preview device form factor"
              className="flex items-center gap-1 p-1 bg-[#141418] border border-white/10 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setPreviewFrame('phone')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  previewFrame === 'phone'
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Phone</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewFrame('desktop')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  previewFrame === 'desktop'
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Laptop className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Laptop / PC</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewFrame('dock')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  previewFrame === 'dock'
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Desk Stand</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onEnterFullscreen}
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#F2B705]" aria-hidden="true" />
              <span>Full Screen</span>
            </button>
          </div>

          {/* Live AOD Device Viewport */}
          <div className="flex items-center justify-center min-h-[420px] sm:min-h-[540px] py-2">
            {previewFrame === 'phone' && (
              <div className="w-[260px] sm:w-[300px] aspect-[9/19] rounded-[38px] p-2.5 bg-[#1B1B21] border border-white/20 shadow-2xl">
                <div className="relative w-full h-full rounded-[30px] overflow-hidden flex items-center justify-center bg-[#040405]">
                  <AodBackgroundCanvas config={config} wallpapers={wallpapers} />
                  {/* Dynamic Island notch */}
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-4 rounded-full bg-black border border-white/10 z-20" />
                  <div className="relative z-10 px-4">
                    <AodClockRenderer config={config} />
                  </div>
                </div>
              </div>
            )}

            {previewFrame === 'desktop' && (
              <div className="w-full max-w-2xl">
                <div className="aspect-[16/10] rounded-2xl p-2.5 bg-[#1B1B21] border border-white/20 shadow-2xl">
                  <div className="relative w-full h-full rounded-xl overflow-hidden flex items-center justify-center bg-[#040405]">
                    <AodBackgroundCanvas config={config} wallpapers={wallpapers} />
                    <div className="relative z-10 px-6">
                      <AodClockRenderer config={config} />
                    </div>
                  </div>
                </div>
                <div className="mx-auto w-28 h-2.5 bg-[#24242A] rounded-b-lg" />
                <div className="mx-auto w-48 h-1.5 bg-[#32323A] rounded-full" />
              </div>
            )}

            {previewFrame === 'dock' && (
              <div className="w-full max-w-xl aspect-[16/9] rounded-[30px] p-3 bg-[#1A1A20] border border-white/20 shadow-2xl">
                <div className="relative w-full h-full rounded-[22px] overflow-hidden flex items-center justify-center bg-[#040405]">
                  <AodBackgroundCanvas config={config} wallpapers={wallpapers} />
                  <div className="relative z-10 px-6">
                    <AodClockRenderer config={config} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Customizer Control Panel */}
        <div className="lg:col-span-5 bg-[#0B0B0E] border border-white/10 rounded-2xl p-5 sm:p-6">
          {/* 3-Tab Switcher */}
          <div
            role="tablist"
            aria-label="AOD customization panels"
            className="grid grid-cols-3 gap-1.5 p-1 bg-[#141418] border border-white/10 rounded-xl mb-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'clock'}
              onClick={() => setActiveTab('clock')}
              className={`py-2 px-2 text-xs sm:text-sm font-medium rounded-lg flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'clock'
                  ? 'bg-[#F2B705] text-[#050505] font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clock Style</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'background'}
              onClick={() => setActiveTab('background')}
              className={`py-2 px-2 text-xs sm:text-sm font-medium rounded-lg flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'background'
                  ? 'bg-[#F2B705] text-[#050505] font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Background</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'glass'}
              onClick={() => setActiveTab('glass')}
              className={`py-2 px-2 text-xs sm:text-sm font-medium rounded-lg flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'glass'
                  ? 'bg-[#F2B705] text-[#050505] font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Liquid Glass</span>
            </button>
          </div>

          {/* TAB 1: CLOCK STYLE (Digital & Analog) */}
          {activeTab === 'clock' && (
            <div className="space-y-6">
              {/* Digital vs Analog Toggle */}
              <div>
                <span className="text-xs font-medium text-zinc-400 block mb-2.5">Clock Type</span>
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#141418] border border-white/10 rounded-xl">
                  <button
                    type="button"
                    onClick={() => onChangeConfig((p) => ({ ...p, clockMode: 'digital' }))}
                    className={`py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      config.clockMode === 'digital'
                        ? 'bg-white/15 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Digital Clocks
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeConfig((p) => ({ ...p, clockMode: 'analog' }))}
                    className={`py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      config.clockMode === 'analog'
                        ? 'bg-white/15 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Analog Clocks
                  </button>
                </div>
              </div>

              {/* Clock Face Options */}
              {config.clockMode === 'digital' ? (
                <div>
                  <span className="text-xs font-medium text-zinc-400 block mb-2.5">
                    Digital Clock Options
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {DIGITAL_OPTIONS.map((opt) => {
                      const active = config.digitalStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onChangeConfig((p) => ({ ...p, digitalStyle: opt.id }))
                          }
                          className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#F2B705]/12 border-[#F2B705] text-white'
                              : 'bg-[#131317] border-white/10 text-zinc-300 hover:border-white/25'
                          }`}
                        >
                          <div className="font-display font-mono-tabular text-lg font-semibold text-white">
                            {opt.sample}
                          </div>
                          <div className="text-xs text-zinc-400 mt-1">{opt.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <span className="text-xs font-medium text-zinc-400 block mb-2.5">
                    Analog Clock Options
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {ANALOG_OPTIONS.map((opt) => {
                      const active = config.analogStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onChangeConfig((p) => ({ ...p, analogStyle: opt.id }))
                          }
                          className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#F2B705]/12 border-[#F2B705] text-white'
                              : 'bg-[#131317] border-white/10 text-zinc-300 hover:border-white/25'
                          }`}
                        >
                          <div className="font-display text-sm font-semibold text-white">
                            {opt.label}
                          </div>
                          <div className="text-xs text-zinc-400 mt-1">{opt.detail}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Ink Color Swatches */}
              <div>
                <span className="text-xs font-medium text-zinc-400 block mb-2.5">
                  Dial &amp; Numeral Tint
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {INK_SWATCHES.map((swatch) => {
                    const active = config.inkColor === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => onChangeConfig((p) => ({ ...p, inkColor: swatch.id }))}
                        aria-label={`Set clock color to ${swatch.label}`}
                        className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                          active
                            ? 'border-[#F2B705] bg-white/10 text-white'
                            : 'border-white/10 bg-[#131317] text-zinc-400 hover:text-white'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/25"
                          style={{ backgroundColor: swatch.color }}
                        />
                        <span>{swatch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scale Slider */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="clock-scale-slider" className="text-xs font-medium text-zinc-300">
                    Clock Scale
                  </label>
                  <span className="font-mono-tabular text-xs text-[#F2B705]">
                    {Math.round(config.clockScale * 100)}%
                  </span>
                </div>
                <input
                  id="clock-scale-slider"
                  type="range"
                  min={0.7}
                  max={1.35}
                  step={0.05}
                  value={config.clockScale}
                  onChange={(e) =>
                    onChangeConfig((p) => ({ ...p, clockScale: Number(e.target.value) }))
                  }
                  className="w-full wallx-slider"
                />
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/[0.08]">
                {config.clockMode === 'digital' && (
                  <button
                    type="button"
                    onClick={() => onChangeConfig((p) => ({ ...p, use24Hour: !p.use24Hour }))}
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer ${
                      config.use24Hour
                        ? 'bg-white/10 border-white/25 text-white'
                        : 'bg-[#131317] border-white/10 text-zinc-400'
                    }`}
                  >
                    <span>24-Hour Time</span>
                    <span className="font-mono-tabular text-[#F2B705]">
                      {config.use24Hour ? 'ON' : 'OFF'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onChangeConfig((p) => ({ ...p, showSeconds: !p.showSeconds }))}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer ${
                    config.showSeconds
                      ? 'bg-white/10 border-white/25 text-white'
                      : 'bg-[#131317] border-white/10 text-zinc-400'
                  }`}
                >
                  <span>Show Seconds</span>
                  <span className="font-mono-tabular text-[#F2B705]">
                    {config.showSeconds ? 'ON' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeConfig((p) => ({ ...p, showDate: !p.showDate }))}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer ${
                    config.showDate
                      ? 'bg-white/10 border-white/25 text-white'
                      : 'bg-[#131317] border-white/10 text-zinc-400'
                  }`}
                >
                  <span>Show Date</span>
                  <span className="font-mono-tabular text-[#F2B705]">
                    {config.showDate ? 'ON' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeConfig((p) => ({ ...p, oledDrift: !p.oledDrift }))}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer ${
                    config.oledDrift
                      ? 'bg-white/10 border-white/25 text-white'
                      : 'bg-[#131317] border-white/10 text-zinc-400'
                  }`}
                >
                  <span>OLED Burn-in Shift</span>
                  <span className="font-mono-tabular text-[#F2B705]">
                    {config.oledDrift ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: BACKGROUND */}
          {activeTab === 'background' && (
            <div className="space-y-6">
              {/* Solid OLED Backdrops */}
              <div>
                <span className="text-xs font-medium text-zinc-400 block mb-2.5">
                  Pure OLED &amp; Solid Backdrops
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { mode: 'oled_black', label: 'OLED Black', swatch: '#040405' },
                      { mode: 'deep_slate', label: 'Deep Slate', swatch: '#0B1018' },
                      { mode: 'warm_obsidian', label: 'Obsidian', swatch: '#120E0B' },
                    ] as Array<{ mode: AodBackgroundMode; label: string; swatch: string }>
                  ).map((item) => {
                    const active = config.backgroundMode === item.mode;
                    return (
                      <button
                        key={item.mode}
                        type="button"
                        onClick={() =>
                          onChangeConfig((p) => ({ ...p, backgroundMode: item.mode }))
                        }
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                          active
                            ? 'border-[#F2B705] bg-white/10'
                            : 'border-white/10 bg-[#131317] hover:border-white/25'
                        }`}
                      >
                        <div
                          className="w-full h-7 rounded-md border border-white/15 mb-2"
                          style={{ backgroundColor: item.swatch }}
                        />
                        <div className="text-xs font-medium text-white truncate">{item.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Artistic Wallpaper Picker */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-medium text-zinc-400">
                    WallX Backgrounds ({filteredBgWallpapers.length})
                  </span>
                  <div className="flex items-center gap-3">
                    <select
                      aria-label="Filter AOD background wallpapers by style"
                      value={bgStyleFilter}
                      onChange={(e) => setBgStyleFilter(e.target.value as WallpaperCategory)}
                      className="text-xs bg-[#141418] text-zinc-200 border border-white/15 rounded-lg px-2 py-1 focus:outline-none focus:border-[#F2B705]"
                    >
                      <option value="All">All Styles</option>
                      <option value="Architectural">Architectural</option>
                      <option value="Landscape">Landscape</option>
                      <option value="Sculptural">Sculptural</option>
                      <option value="Botanical">Botanical</option>
                      <option value="Geometric">Geometric</option>
                      <option value="Minimalist">Minimalist</option>
                      <option value="Cosmic">Cosmic</option>
                      <option value="Kinetic">Kinetic</option>
                      <option value="Chromatic">Chromatic</option>
                      <option value="Organic">Organic</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-medium text-[#F2B705] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload</span>
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCustomUpload}
                    className="hidden"
                    aria-label="Upload custom AOD background image"
                  />
                </div>

                <div className="grid grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
                  {filteredBgWallpapers.map((wp) => {
                    const isSelected =
                      config.backgroundMode === 'wallpaper' && config.wallpaperId === wp.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig((p) => ({
                            ...p,
                            backgroundMode: 'wallpaper',
                            wallpaperId: wp.id,
                          }))
                        }
                        title={`${wp.editionNumber}. ${wp.title} (${wp.artist})`}
                        aria-label={`Use ${wp.title} as AOD background`}
                        className={`relative aspect-[9/14] rounded-xl overflow-hidden border transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#F2B705] ring-2 ring-[#F2B705]/40'
                            : 'border-white/10 hover:border-white/30'
                        }`}
                      >
                        <WallpaperImage
                          wallpaper={wp}
                          previewWidth={180}
                          previewHeight={280}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Background Brightness / Dimming */}
              <div className="pt-2 border-t border-white/[0.08]">
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="bg-dim-slider" className="text-xs font-medium text-zinc-300">
                    Background Brightness
                  </label>
                  <span className="font-mono-tabular text-xs text-[#F2B705]">
                    {config.backgroundDimming}%
                  </span>
                </div>
                <input
                  id="bg-dim-slider"
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={config.backgroundDimming}
                  onChange={(e) =>
                    onChangeConfig((p) => ({ ...p, backgroundDimming: Number(e.target.value) }))
                  }
                  className="w-full wallx-slider"
                />
                <p className="text-xs text-zinc-500 mt-2">
                  Lower brightness preserves deep OLED contrast while keeping artwork visible.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: LIQUID GLASS (TRANSPARENCY) */}
          {activeTab === 'glass' && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-medium text-zinc-400 block mb-2.5">
                  Liquid Glass Surface Mode
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {GLASS_FRAME_OPTIONS.map((opt) => {
                    const active = config.glassFrame === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig((p) => ({ ...p, glassFrame: opt.id }))
                        }
                        className={`px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F2B705]/12 border-[#F2B705] text-white'
                            : 'bg-[#131317] border-white/10 text-zinc-300 hover:border-white/25'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Glass Tint */}
              <div>
                <span className="text-xs font-medium text-zinc-400 block mb-2.5">
                  Optical Glass Tint
                </span>
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#141418] border border-white/10 rounded-xl">
                  <button
                    type="button"
                    onClick={() => onChangeConfig((p) => ({ ...p, glassTint: 'crystal' }))}
                    className={`py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      config.glassTint === 'crystal'
                        ? 'bg-white/15 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Crystal Frost
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeConfig((p) => ({ ...p, glassTint: 'smoked' }))}
                    className={`py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      config.glassTint === 'smoked'
                        ? 'bg-white/15 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Smoked Obsidian
                  </button>
                </div>
              </div>

              {/* Transparency (Glass Opacity) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="glass-opacity-slider" className="text-xs font-medium text-zinc-300">
                    Liquid Glass Transparency (Opacity)
                  </label>
                  <span className="font-mono-tabular text-xs text-[#F2B705]">
                    {config.glassOpacity}%
                  </span>
                </div>
                <input
                  id="glass-opacity-slider"
                  type="range"
                  min={0}
                  max={90}
                  step={2}
                  value={config.glassOpacity}
                  onChange={(e) =>
                    onChangeConfig((p) => ({ ...p, glassOpacity: Number(e.target.value) }))
                  }
                  className="w-full wallx-slider"
                />
              </div>

              {/* Optical Blur */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="glass-blur-slider" className="text-xs font-medium text-zinc-300">
                    Optical Backdrop Blur
                  </label>
                  <span className="font-mono-tabular text-xs text-[#F2B705]">
                    {config.glassBlur}px
                  </span>
                </div>
                <input
                  id="glass-blur-slider"
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={config.glassBlur}
                  onChange={(e) =>
                    onChangeConfig((p) => ({ ...p, glassBlur: Number(e.target.value) }))
                  }
                  className="w-full wallx-slider"
                />
              </div>

              {/* Specular Rim Sheen */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="glass-sheen-slider" className="text-xs font-medium text-zinc-300">
                    Specular Rim Highlight
                  </label>
                  <span className="font-mono-tabular text-xs text-[#F2B705]">
                    {config.glassSheen}%
                  </span>
                </div>
                <input
                  id="glass-sheen-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={config.glassSheen}
                  onChange={(e) =>
                    onChangeConfig((p) => ({ ...p, glassSheen: Number(e.target.value) }))
                  }
                  className="w-full wallx-slider"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
