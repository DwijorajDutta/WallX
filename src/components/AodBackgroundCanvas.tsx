import React, { useMemo } from 'react';
import { AodConfig, WallpaperItem } from '../types/wallx';
import { getProceduralPreviewDataUrl } from '../utils/proceduralArt';
import { getAiScenePreviewDataUrl } from '../utils/aiSceneRenderer';

interface AodBackgroundCanvasProps {
  config: AodConfig;
  wallpapers: WallpaperItem[];
  highRes?: boolean;
}

export const AodBackgroundCanvas: React.FC<AodBackgroundCanvasProps> = ({
  config,
  wallpapers,
  highRes = false,
}) => {
  const activeWallpaper = useMemo(
    () => wallpapers.find((w) => w.id === config.wallpaperId) ?? wallpapers[0],
    [wallpapers, config.wallpaperId]
  );

  const imageSrc = useMemo(() => {
    if (config.backgroundMode === 'custom' && config.customImageUrl) {
      return config.customImageUrl;
    }
    if (config.backgroundMode === 'wallpaper' && activeWallpaper) {
      if (activeWallpaper.sourceType === 'ai_scene' && activeWallpaper.aiScene) {
        return getAiScenePreviewDataUrl(
          activeWallpaper.id,
          activeWallpaper.aiScene,
          highRes ? 1440 : 800,
          highRes ? 2560 : 1420
        );
      }
      if (activeWallpaper.sourceType === 'procedural' && activeWallpaper.proceduralId) {
        return getProceduralPreviewDataUrl(
          activeWallpaper.proceduralId,
          highRes ? 1440 : 800,
          highRes ? 2560 : 1420,
          activeWallpaper.proceduralParams
        );
      }
      return activeWallpaper.imageUrl ?? '';
    }
    return '';
  }, [config.backgroundMode, config.customImageUrl, activeWallpaper, highRes]);

  const solidColor =
    config.backgroundMode === 'deep_slate'
      ? '#0B1018'
      : config.backgroundMode === 'warm_obsidian'
      ? '#120E0B'
      : '#040405';

  const dimOverlayAlpha = Math.max(0, Math.min(0.9, 1 - config.backgroundDimming / 100));

  return (
    <>
      <div className="absolute inset-0" style={{ backgroundColor: solidColor }} />

      {imageSrc && (
        <img
          src={imageSrc}
          alt="Always-On Display background artwork"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Dimming scrim for comfortable OLED Always-On Display legibility */}
      <div
        className="absolute inset-0 transition-opacity duration-200"
        style={{ backgroundColor: `rgba(0, 0, 0, ${dimOverlayAlpha.toFixed(2)})` }}
      />

      {/* Full-Canvas Liquid Glass Veil mode */}
      {config.glassFrame === 'full_veil' && (
        <div
          className="absolute inset-0 transition-all duration-200"
          style={{
            backdropFilter: `blur(${config.glassBlur}px) saturate(165%)`,
            WebkitBackdropFilter: `blur(${config.glassBlur}px) saturate(165%)`,
            backgroundColor:
              config.glassTint === 'crystal'
                ? `rgba(255, 255, 255, ${(config.glassOpacity / 100) * 0.22})`
                : `rgba(8, 10, 14, ${(config.glassOpacity / 100) * 0.65})`,
          }}
        />
      )}
    </>
  );
};
