import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onLaunchFullscreenAod: () => void;
  onNavigateSaved: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onLaunchFullscreenAod, onNavigateSaved }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#050505]/85 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B705] rounded-sm"
        >
          WallX
        </a>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
        >
          <a
            href="#gallery"
            className="hover:text-white hover:underline underline-offset-4 decoration-[#F2B705] transition-colors whitespace-nowrap shrink-0"
          >
            Discover
          </a>
          <a
            href="#wallx-ai"
            className="hover:text-white hover:underline underline-offset-4 decoration-[#F2B705] transition-colors whitespace-nowrap shrink-0"
          >
            WallX.ai
          </a>
          <a
            href="#aod-studio"
            className="hover:text-white hover:underline underline-offset-4 decoration-[#F2B705] transition-colors whitespace-nowrap shrink-0"
          >
            AOD Studio
          </a>
          <button
            type="button"
            onClick={onNavigateSaved}
            className="hover:text-white hover:underline underline-offset-4 decoration-[#F2B705] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Saved
          </button>
        </nav>

        {/* Zone 3: 1 primary action + compact mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onLaunchFullscreenAod}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#050505] bg-[#F2B705] hover:bg-[#f5c438] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Fullscreen AOD
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 text-zinc-300 hover:text-white rounded-lg border border-white/10 min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/[0.08] bg-[#0B0B0D] px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-zinc-300"
        >
          <a
            href="#gallery"
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 hover:text-white whitespace-nowrap shrink-0"
          >
            Discover
          </a>
          <a
            href="#wallx-ai"
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 hover:text-white whitespace-nowrap shrink-0"
          >
            WallX.ai
          </a>
          <a
            href="#aod-studio"
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 hover:text-white whitespace-nowrap shrink-0"
          >
            AOD Studio
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateSaved();
            }}
            className="py-1.5 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Saved
          </button>
        </nav>
      )}
    </header>
  );
};
