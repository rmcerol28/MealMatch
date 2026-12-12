import React, { useEffect, useState } from 'react';
import { DishArtType } from '../data/canteenData';
import sampleCafeDrinks from '../assets/images/sample_cafe_drinks_1797070001179.jpg';
import sampleChickenPastil from '../assets/images/sample_chicken_pastil_1797069999236.jpg';
import sampleNoodlesSiomai from '../assets/images/sample_noodles_siomai_1797069999669.jpg';
import sampleRiceViand from '../assets/images/sample_rice_viand_1797069999267.jpg';
import sampleSilogKatsu from '../assets/images/sample_silog_katsu_1797069999953.jpg';
import sampleVeggieLumpia from '../assets/images/sample_veggie_lumpia_1797069998657.jpg';

const SAMPLE_FOOD_PHOTO_BY_ART: Record<DishArtType, string> = {
  'rice-bowl': sampleRiceViand,
  'budget-bowl': sampleRiceViand,
  'halal-plate': sampleChickenPastil,
  silog: sampleSilogKatsu,
  'fried-chicken': sampleSilogKatsu,
  noodles: sampleNoodlesSiomai,
  merienda: sampleNoodlesSiomai,
  veggie: sampleVeggieLumpia,
  'cold-drink': sampleCafeDrinks,
  'coffee-pastry': sampleCafeDrinks,
};

interface DishIllustrationProps {
  artType: DishArtType;
  imageUrl?: string;
  alt?: string;
  soldOut?: boolean;
  closed?: boolean;
  useSamplePhoto?: boolean;
  className?: string;
}

export const DishIllustration: React.FC<DishIllustrationProps> = ({
  artType,
  imageUrl,
  alt = 'Meal item photo',
  soldOut = false,
  closed = false,
  useSamplePhoto = true,
  className = '',
}) => {
  const resolvedPhotoUrl =
    imageUrl || (useSamplePhoto ? SAMPLE_FOOD_PHOTO_BY_ART[artType] : undefined);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedPhotoUrl]);

  const renderArtwork = () => {
    switch (artType) {
      case 'rice-bowl':
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="160" fill="#F9F9FA" />
            <circle cx="120" cy="84" r="56" fill="#FFFFFF" stroke="#E5E5E5" strokeWidth="2" />
            <circle cx="120" cy="84" r="44" fill="#FFF1F2" />
            <path d="M84 88 C88 64, 152 64, 156 88 Z" fill="#FFFFFF" stroke="#111217" strokeWidth="2.5" strokeLinejoin="round" />
            <ellipse cx="132" cy="96" rx="20" ry="12" fill="#D91B24" opacity="0.92" />
            <ellipse cx="106" cy="97" rx="16" ry="10" fill="#111217" opacity="0.86" />
            <circle cx="120" cy="84" r="4" fill="#D91B24" />
          </svg>
        );

      case 'halal-plate':
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="160" fill="#F9F9FA" />
            <path d="M46 94 Q120 44 194 94 Q120 132 46 94 Z" fill="#111217" opacity="0.9" />
            <ellipse cx="114" cy="88" rx="34" ry="18" fill="#FFFFFF" stroke="#111217" strokeWidth="2.5" />
            <path d="M96 86 Q114 72 132 86" fill="#D91B24" />
            <circle cx="148" cy="90" r="14" fill="#FFFFFF" stroke="#111217" strokeWidth="2.5" />
            <circle cx="148" cy="90" r="6" fill="#D91B24" />
          </svg>
        );

      case 'silog':
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="160" fill="#F9F9FA" />
            <ellipse cx="120" cy="88" rx="68" ry="42" fill="#111217" />
            <ellipse cx="120" cy="86" rx="58" ry="34" fill="#FFFFFF" />
            <circle cx="96" cy="86" r="18" fill="#F4F4F5" stroke="#111217" strokeWidth="2.5" />
            <path d="M126 70 C142 66, 158 76, 152 92 C146 106, 124 104, 120 90 C118 80, 120 72, 126 70 Z" fill="#FFFFFF" stroke="#111217" strokeWidth="2.5" />
            <circle cx="137" cy="86" r="9" fill="#D91B24" />
          </svg>
        );

      case 'noodles':
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="160" fill="#F9F9FA" />
            <path d="M68 82 H172 C170 116, 148 130, 120 130 C92 130, 70 116, 68 82 Z" fill="#D91B24" />
            <rect x="96" y="130" width="48" height="8" rx="2" fill="#111217" />
            <path d="M76 82 Q96 64 120 74 Q144 64 164 82" fill="#FFFFFF" stroke="#111217" strokeWidth="2.5" />
          </svg>
        );

      case 'veggie':
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="160" fill="#F9F9FA" />
            <circle cx="120" cy="84" r="52" fill="#FFFFFF" stroke="#111217" strokeWidth="2.5" />
            <circle cx="120" cy="84" r="40" fill="#F4F4F5" />
            <rect x="92" y="68" width="22" height="22" rx="4" fill="#FFFFFF" stroke="#111217" strokeWidth="2.5" />
            <rect x="122" y="76" width="22" height="22" rx="4" fill="#FFFFFF" stroke="#111217" strokeWidth="2.5" />
          </svg>
        );

      case 'fried-chicken':
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="160" fill="#F9F9FA" />
            <rect x="64" y="48" width="112" height="72" rx="14" fill="#FFFFFF" stroke="#111217" strokeWidth="2.5" />
            <rect x="82" y="64" width="16" height="40" rx="6" fill="#D91B24" />
            <rect x="103" y="64" width="16" height="40" rx="6" fill="#D91B24" opacity="0.88" />
            <rect x="124" y="64" width="16" height="40" rx="6" fill="#D91B24" />
          </svg>
        );

      case 'merienda':
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="160" fill="#F9F9FA" />
            <ellipse cx="120" cy="90" rx="62" ry="36" fill="#FFFFFF" stroke="#111217" strokeWidth="2.5" />
            <path d="M82 90 C92 70, 148 70, 158 90" fill="none" stroke="#D91B24" strokeWidth="4" strokeLinecap="round" />
            <path d="M88 98 C102 80, 138 80, 152 98" fill="none" stroke="#111217" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        );

      case 'cold-drink':
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="160" fill="#F9F9FA" />
            <path d="M132 32 L124 60" stroke="#111217" strokeWidth="4" strokeLinecap="round" />
            <path d="M92 58 H148 L140 128 H100 Z" fill="#FFFFFF" stroke="#111217" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M97 82 H143 L138 124 H102 Z" fill="#D91B24" opacity="0.9" />
          </svg>
        );

      case 'coffee-pastry':
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="160" fill="#F9F9FA" />
            <rect x="82" y="64" width="56" height="58" rx="10" fill="#111217" />
            <path d="M138 76 H148 C156 76, 156 104, 148 104 H138" fill="none" stroke="#111217" strokeWidth="4" />
          </svg>
        );

      case 'budget-bowl':
      default:
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="160" fill="#F9F9FA" />
            <path d="M68 78 H172 C170 114, 148 128, 120 128 C92 128, 70 114, 68 78 Z" fill="#FFFFFF" stroke="#D91B24" strokeWidth="4" />
            <rect x="98" y="128" width="44" height="8" rx="2" fill="#D91B24" />
          </svg>
        );
    }
  };

  return (
    <div
      className={`relative w-full aspect-[4/3] overflow-hidden bg-[#F7F7F7] select-none ${
        soldOut || closed ? 'opacity-60 grayscale-[35%]' : ''
      } ${className}`}
    >
      {resolvedPhotoUrl && !imgFailed ? (
        <img
          src={resolvedPhotoUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        renderArtwork()
      )}
    </div>
  );
};
