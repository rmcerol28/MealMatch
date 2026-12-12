import React from 'react';

interface FooterProps {
  onNavigate: (sectionId: string, openStallsView?: boolean) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#111217] text-white pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-white/15">
          <div>
            <p className="font-display text-2xl font-extrabold tracking-tight text-white">
              MealMatch
            </p>
            <p className="text-base text-zinc-200 mt-1">
              MSU-IIT Canteen Menu &amp; Budget Finder · Stalls 01–10
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-6 text-base font-medium text-zinc-200">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Home
            </a>
            <a
              href="#finder"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('finder', false);
              }}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Menu &amp; Finder
            </a>
            <a
              href="#stalls"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('finder', true);
              }}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              10 Stalls
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('about');
              }}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              About
            </a>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-base text-zinc-200">
          <p>
            © {new Date().getFullYear()} MealMatch for MSU-IIT Students &amp; Staff.
          </p>
          <p>
            Note: All MSU-IIT canteen stall menus and ₱ prices shown are sample data only.
          </p>
        </div>
      </div>
    </footer>
  );
};
