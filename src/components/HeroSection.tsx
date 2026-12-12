import React, { useState } from 'react';
import { Search } from 'lucide-react';

interface HeroSectionProps {
  totalMeals: number;
  availableMealsCount: number;
  onStartFinding: (presetBudget?: number) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  totalMeals,
  availableMealsCount,
  onStartFinding,
}) => {
  const [logoError, setLogoError] = useState(false);

  return (
    <section
      id="home"
      className="bg-white border-b border-[#D4D4D8] py-12 sm:py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Core Campus Value Proposition */}
          <div className="lg:col-span-7 flex flex-col justify-center min-w-0">
            <p className="text-base font-bold text-[#D91B24] mb-3 sm:mb-4">
              MSU-IIT University Canteen · Stalls 1 to 10
            </p>

            <h1
              className="font-display font-extrabold tracking-tight text-[#111217] leading-[1.12] mb-5 sm:mb-6"
              style={{
                fontSize: 'clamp(2rem, 4.4vw, 3.75rem)',
                textWrap: 'balance',
              }}
            >
              Find affordable, available campus meals in seconds.
            </h1>

            <p className="text-base sm:text-xl text-[#27272A] leading-relaxed max-w-2xl mb-7 sm:mb-8">
              MealMatch matches your daily peso budget with available dishes across all
              10 university canteen stalls. It helps MSU-IIT students and staff check
              canteen stall menus and prices before lining up.
            </p>

            {/* Single Primary Red CTA */}
            <div className="mb-8 sm:mb-10">
              <button
                type="button"
                onClick={() => onStartFinding()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 sm:px-10 py-4 sm:py-5 text-lg sm:text-xl font-bold text-white bg-[#D91B24] hover:bg-[#B5141C] rounded-full shadow-sm transition-colors min-h-[56px] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111217]"
              >
                <Search className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
                <span>Find Meals Now</span>
              </button>
            </div>

            {/* Quick Budget Shortcuts */}
            <div className="pt-6 border-t border-[#D4D4D8]">
              <p className="text-base font-semibold text-[#27272A] mb-3">
                Jump straight to a daily budget:
              </p>
              <div className="flex flex-wrap gap-2.5">
                {[50, 65, 85, 100].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => onStartFinding(amount)}
                    className="px-4 py-2.5 text-base font-bold text-[#111217] bg-white hover:bg-[#FFF1F2] hover:text-[#D91B24] border border-[#D4D4D8] hover:border-[#D91B24] rounded-xl transition-colors tabular-nums min-h-[44px] whitespace-nowrap cursor-pointer"
                  >
                    Under ₱{amount}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Official MealMatch Logo Showcase */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex-1 bg-white border border-[#D4D4D8] rounded-2xl p-8 sm:p-10 flex flex-col items-center justify-between gap-8">
              <div className="w-full flex-1 flex items-center justify-center bg-white border border-[#E5E5E5] rounded-xl p-6 sm:p-8 min-h-[240px]">
                {!logoError ? (
                  <img
                    src="./assets/aistudio/Gemini_Generated_Image_ecloxgecloxgeclo_b74e2291.png"
                    alt="MealMatch official logo featuring a red heart location pin over a bowl"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoError(true)}
                    className="w-48 h-48 sm:w-56 sm:h-56 object-contain"
                  />
                ) : (
                  <div className="text-center">
                    <div className="font-display text-3xl font-extrabold text-[#111217]">
                      MealMatch
                    </div>
                    <p className="text-base font-medium text-[#27272A] mt-1">
                      MSU-IIT Canteen Finder
                    </p>
                  </div>
                )}
              </div>

              {/* Clean Campus Snapshot Strip */}
              <div className="w-full grid grid-cols-3 gap-3 sm:gap-4 pt-4 border-t border-[#D4D4D8] text-center">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#111217] tabular-nums">
                    10
                  </p>
                  <p className="text-base font-medium text-[#27272A] mt-0.5">
                    Canteen stalls
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#D91B24] tabular-nums">
                    {availableMealsCount}
                  </p>
                  <p className="text-base font-medium text-[#27272A] mt-0.5">
                    Available now
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#111217] tabular-nums">
                    ₱20+
                  </p>
                  <p className="text-base font-medium text-[#27272A] mt-0.5">
                    {totalMeals} menu items
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
