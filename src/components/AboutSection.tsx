import React, { useState } from 'react';
import { Users } from 'lucide-react';

interface AboutSectionProps {
  onJumpToFinder: () => void;
}

const GROUP_MEMBERS = [
  'Rajiv Elyish M. Arumpac',
  'Cristil L. Cabus',
  'Keira Leigh C. La Madrid',
  'Denisse L. Gamao',
  'Gian Mariquit',
];

const HOW_TO_STEPS = [
  {
    number: '01.',
    title: 'Set your budget or category',
    description:
      'Use the peso slider, quick budget shortcuts, or meal categories to narrow dishes down to what fits your allowance.',
  },
  {
    number: '02.',
    title: 'Browse available stalls',
    description:
      'Compare sample menus, preparation times, and stock status across all 10 MSU-IIT canteen stalls before lining up.',
  },
  {
    number: '03.',
    title: 'Tap + Add to check your meal total',
    description:
      'Combine viands, rice meals, or drinks to check your total peso cost against your budget right away.',
  },
];

export const AboutSection: React.FC<AboutSectionProps> = ({ onJumpToFinder }) => {
  const [logoError, setLogoError] = useState(false);

  return (
    <section
      id="about"
      className="bg-white border-t border-[#D4D4D8] py-16 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: About & 3-Step How to Use MealMatch Guide */}
          <div className="lg:col-span-7">
            <p className="text-base font-bold text-[#D91B24] mb-3">
              About MealMatch
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111217] mb-5"
              style={{ textWrap: 'balance' }}
            >
              Built for busy MSU-IIT break times and student budgets.
            </h2>
            <p className="text-lg text-[#27272A] leading-relaxed mb-8">
              MealMatch helps MSU-IIT students and staff check sample menus, peso
              prices, and dish availability across all 10 university canteen stalls
              before lining up. Everything runs on sample canteen data with no logins,
              accounts, or personal information required.
            </p>

            {/* 3-Step Guide */}
            <div className="bg-white border border-[#D4D4D8] rounded-2xl p-6 sm:p-8">
              <h3 className="font-display text-2xl font-bold text-[#111217] mb-6">
                How to Use MealMatch
              </h3>

              <ol className="divide-y divide-[#D4D4D8]">
                {HOW_TO_STEPS.map((step) => (
                  <li key={step.number} className="py-5 first:pt-0 last:pb-0 flex items-start gap-4">
                    <span className="font-display text-2xl font-extrabold text-[#D91B24] tabular-nums shrink-0 leading-snug">
                      {step.number}
                    </span>
                    <div>
                      <h4 className="font-display text-lg sm:text-xl font-bold text-[#111217] mb-1">
                        {step.title}
                      </h4>
                      <p className="text-base sm:text-lg text-[#27272A] leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right Column: Group Members & Sample Data Card */}
          <div className="lg:col-span-5 bg-white border border-[#D4D4D8] rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-4 pb-6 border-b border-[#D4D4D8]">
              {!logoError ? (
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_ecloxgecloxgeclo_b74e2291.png"
                  alt="MealMatch logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="w-16 h-16 object-contain shrink-0"
                />
              ) : null}
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111217]">
                  Project Team
                </h3>
                <p className="text-base font-medium text-[#27272A]">
                  MSU-IIT MealMatch Group Members
                </p>
              </div>
            </div>

            <div className="py-6 border-b border-[#D4D4D8]">
              <div className="flex items-center gap-2 text-base font-bold text-[#D91B24] mb-4">
                <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Created By (5 Members)</span>
              </div>

              <ul className="space-y-3">
                {GROUP_MEMBERS.map((member, index) => (
                  <li
                    key={member}
                    className="flex items-center gap-3 text-lg font-bold text-[#111217]"
                  >
                    <span className="text-base font-bold text-[#27272A] tabular-nums w-7">
                      0{index + 1}.
                    </span>
                    <span>{member}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="py-5 text-base text-[#27272A] leading-relaxed">
              Sample Data Notice: All 10 stalls, prices (
              <strong className="font-bold text-[#111217]">₱20–₱115</strong>), and
              availability statuses are sample campus canteen listings for
              demonstration only. No sign-in or personal details are collected.
            </div>

            <button
              type="button"
              onClick={onJumpToFinder}
              className="w-full py-3.5 px-5 text-base sm:text-lg font-bold text-white bg-[#D91B24] hover:bg-[#B5141C] rounded-full transition-colors min-h-[48px] cursor-pointer"
            >
              Try the Meal Finder
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
