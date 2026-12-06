import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Minimize2 } from 'lucide-react';
import { AodConfig, WallpaperItem } from '../types/wallx';
import { AodBackgroundCanvas } from './AodBackgroundCanvas';
import { AodClockRenderer } from './AodClockRenderer';

interface FullscreenAodOverlayProps {
  isOpen: boolean;
  config: AodConfig;
  wallpapers: WallpaperItem[];
  onClose: () => void;
}

export const FullscreenAodOverlay: React.FC<FullscreenAodOverlayProps> = ({
  isOpen,
  config,
  wallpapers,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [driftOffset, setDriftOffset] = useState({ x: 0, y: 0 });
  const hideTimerRef = useRef<number | null>(null);

  const scheduleHide = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
    }, 2800);
  }, []);

  // Request browser fullscreen & Screen Wake Lock when entering Fullscreen AOD
  useEffect(() => {
    if (!isOpen) return;

    scheduleHide();

    let wakeLock: { release?: () => Promise<void> } | null = null;
    const el = containerRef.current;

    if (el && el.requestFullscreen && !document.fullscreenElement) {
      el.requestFullscreen().catch(() => {
        // Iframe or browser policy may restrict native fullscreen;
        // fixed h-dvh w-screen overlay still provides true full-viewport display.
      });
    }

    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    if (nav.wakeLock?.request) {
      nav.wakeLock
        .request('screen')
        .then((sentinel) => {
          wakeLock = sentinel;
        })
        .catch(() => {
          // Wake lock optional when unsupported
        });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        // If user exited native fullscreen via browser ESC, sync overlay state
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
      if (wakeLock?.release) {
        wakeLock.release().catch(() => {});
      }
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, [isOpen, onClose, scheduleHide]);

  // Subtle OLED burn-in drift every 30s if enabled
  useEffect(() => {
    if (!isOpen || !config.oledDrift) {
      setDriftOffset({ x: 0, y: 0 });
      return;
    }
    const id = window.setInterval(() => {
      const x = Math.round((Math.random() - 0.5) * 18);
      const y = Math.round((Math.random() - 0.5) * 18);
      setDriftOffset({ x, y });
    }, 30000);
    return () => window.clearInterval(id);
  }, [isOpen, config.oledDrift]);

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Fullscreen Always-On Display"
      onMouseMove={scheduleHide}
      onTouchStart={scheduleHide}
      onClick={scheduleHide}
      className={`fixed inset-0 z-50 h-dvh w-screen overflow-hidden flex items-center justify-center bg-[#040405] ${
        controlsVisible ? 'cursor-default' : 'cursor-none'
      }`}
    >
      <AodBackgroundCanvas config={config} wallpapers={wallpapers} highRes />

      {/* Minimal Top-Right Exit Control (auto-hides after idle) */}
      <div
        className={`fixed top-5 right-5 z-30 flex items-center gap-3 transition-opacity duration-300 ${
          controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <span className="hidden sm:inline text-xs text-zinc-300 bg-black/50 backdrop-blur-md px-3 py-2 rounded-lg border border-white/10">
          Press ESC or tap to exit
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/20 rounded-xl flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B705]"
        >
          <Minimize2 className="w-4 h-4 text-[#F2B705]" aria-hidden="true" />
          <span>Exit Fullscreen</span>
        </button>
      </div>

      {/* Live AOD Clock with optional OLED Drift */}
      <div
        className="relative z-10 p-6 transition-transform duration-1000 ease-out"
        style={{
          transform: `translate(${driftOffset.x}px, ${driftOffset.y}px)`,
        }}
      >
        <AodClockRenderer config={config} fullscreen />
      </div>
    </div>
  );
};
