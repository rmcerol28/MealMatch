import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onNavigate: (sectionId: string, openStallsView?: boolean) => void;
  onOpenLogin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onNavigate,
  onOpenLogin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId: string, openStallsView = false) => {
    setMobileMenuOpen(false);
    onNavigate(sectionId, openStallsView);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#D4D4D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Crisp Inline Bowl-Pin-Heart SVG + Bold Black MealMatch Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-[#111217] whitespace-nowrap shrink-0 flex items-center gap-2 sm:gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91B24]"
        >
          <svg
            viewBox="0 0 100 92"
            className="w-7 h-7 sm:w-9 sm:h-9 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M27 38 C25 20, 36 10, 50 10 C64 10, 75 20, 73 38 C71 50, 58 61, 50 67 C45 63, 41 59, 37 54"
              fill="none"
              stroke="#D91B24"
              strokeWidth="6.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M50 31 C47 23, 36 24, 36 34 C36 42, 46 47, 58 50"
              fill="none"
              stroke="#D91B24"
              strokeWidth="6.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M50 31 C53 23, 64 24, 64 34 C64 39, 60 43, 55 46"
              fill="none"
              stroke="#D91B24"
              strokeWidth="6.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M41 46 H18 C18 62, 26 70, 35 73 V80 H65 V73 C74 70, 82 62, 82 46 H65"
              fill="none"
              stroke="#D91B24"
              strokeWidth="6.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>MealMatch</span>
        </a>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-base font-bold text-[#27272A]"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home');
            }}
            className="hover:text-[#111217] hover:underline underline-offset-8 decoration-[#D91B24] decoration-2 transition-colors whitespace-nowrap shrink-0 py-1.5"
          >
            Home
          </a>
          <a
            href="#finder"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('finder', false);
            }}
            className="hover:text-[#111217] hover:underline underline-offset-8 decoration-[#D91B24] decoration-2 transition-colors whitespace-nowrap shrink-0 py-1.5"
          >
            Finder
          </a>
          <a
            href="#stalls"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('finder', true);
            }}
            className="hover:text-[#111217] hover:underline underline-offset-8 decoration-[#D91B24] decoration-2 transition-colors whitespace-nowrap shrink-0 py-1.5"
          >
            10 Stalls
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('about');
            }}
            className="hover:text-[#111217] hover:underline underline-offset-8 decoration-[#D91B24] decoration-2 transition-colors whitespace-nowrap shrink-0 py-1.5"
          >
            About
          </a>
        </nav>

        {/* Zone 3: Single Primary Login Button + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenLogin();
            }}
            className="px-5 py-2.5 text-base font-bold text-white bg-[#D91B24] hover:bg-[#B5141C] rounded-full transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111217]"
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-white border border-[#D4D4D8] text-[#111217] hover:border-[#111217] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#D4D4D8] bg-white px-5 py-4 flex flex-col gap-2"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home');
            }}
            className="py-2.5 px-3 text-lg font-bold text-[#111217] hover:bg-zinc-50 rounded-xl"
          >
            Home
          </a>
          <a
            href="#finder"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('finder', false);
            }}
            className="py-2.5 px-3 text-lg font-bold text-[#111217] hover:bg-zinc-50 rounded-xl"
          >
            Finder
          </a>
          <a
            href="#stalls"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('finder', true);
            }}
            className="py-2.5 px-3 text-lg font-bold text-[#111217] hover:bg-zinc-50 rounded-xl"
          >
            10 Stalls
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('about');
            }}
            className="py-2.5 px-3 text-lg font-bold text-[#111217] hover:bg-zinc-50 rounded-xl"
          >
            About
          </a>
        </nav>
      )}
    </header>
  );
};
