import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { WallpaperItem } from '../types/wallx';
import { getProceduralPreviewDataUrl } from '../utils/proceduralArt';

interface WallpaperImageProps {
  wallpaper: WallpaperItem;
  className?: string;
  previewWidth?: number;
  previewHeight?: number;
}

export const WallpaperImage: React.FC<WallpaperImageProps> = ({
  wallpaper,
  className = 'w-full h-full object-cover',
  previewWidth = 420,
  previewHeight = 720,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasError, setHasError] = useState(false);
  const [renderedSrc, setRenderedSrc] = useState<string>('');

  const isProcedural = wallpaper.sourceType === 'procedural';

  useEffect(() => {
    setHasError(false);
    if (!isProcedural) {
      setRenderedSrc('');
      return;
    }

    let cancelled = false;
    const renderArt = () => {
      if (cancelled || !wallpaper.proceduralId) return;
      const url = getProceduralPreviewDataUrl(
        wallpaper.proceduralId,
        previewWidth,
        previewHeight,
        wallpaper.proceduralParams
      );
      if (!cancelled) {
        setRenderedSrc(url);
      }
    };

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      renderArt();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          window.requestAnimationFrame(renderArt);
        }
      },
      { rootMargin: '320px' }
    );
    observer.observe(el);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [wallpaper, isProcedural, previewWidth, previewHeight]);

  const src = isProcedural ? renderedSrc : wallpaper.imageUrl ?? '';

  if (isProcedural && !renderedSrc) {
    return (
      <div
        ref={containerRef}
        className={`w-full h-full ${className}`}
        style={{
          background: `linear-gradient(150deg, ${wallpaper.palette[0]} 0%, ${wallpaper.palette[2]} 58%, ${wallpaper.palette[1]}44 100%)`,
        }}
      />
    );
  }

  if (!src || hasError) {
    return (
      <div
        ref={containerRef}
        className={`flex flex-col items-center justify-center p-6 text-center ${className}`}
        style={{
          background: `linear-gradient(145deg, ${wallpaper.palette[0]} 0%, ${wallpaper.palette[2]} 55%, ${wallpaper.palette[1]}33 100%)`,
        }}
      >
        <ImageIcon className="w-6 h-6 text-zinc-400 mb-2" aria-hidden="true" />
        <span className="font-display text-sm font-medium text-zinc-200">{wallpaper.title}</span>
        <span className="text-xs text-zinc-400 mt-1">{wallpaper.artist}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${wallpaper.title} artistic wallpaper by ${wallpaper.artist}`}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
};
