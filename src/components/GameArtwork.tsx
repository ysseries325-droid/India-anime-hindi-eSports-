import React, { useState } from 'react';
import { Gamepad2, Shield, Swords } from 'lucide-react';
import { GameId } from '../types/esports';

export const BrandEmblem: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M18 2L32 8.5V19.5C32 26.8 25.9 32.1 18 34C10.1 32.1 4 26.8 4 19.5V8.5L18 2Z"
      fill="#12121C"
      stroke="#E11D48"
      strokeWidth="2"
    />
    <path
      d="M12 24L18 9L24 24M14.2 19.5H21.8"
      stroke="#F4F4F8"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M9 12L27 26" stroke="#9333EA" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const AnimeCoinIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" fill="#1E142D" stroke="#A855F7" strokeWidth="1.8" />
    <path
      d="M12 6.5L16.5 12L12 17.5L7.5 12L12 6.5Z"
      fill="#E11D48"
      stroke="#F4F4F8"
      strokeWidth="1.1"
    />
  </svg>
);

interface GameArtworkProps {
  gameId: GameId;
  title: string;
  imageUrl?: string;
  className?: string;
}

export const GameArtwork: React.FC<GameArtworkProps> = ({
  gameId,
  title,
  imageUrl,
  className = 'w-full h-44',
}) => {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#12121B] ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090D] via-[#09090D]/30 to-transparent" />
      </div>
    );
  }

  // Bespoke inline vector/CSS artwork for titles beyond the 5 generated banners
  const isCod = gameId === 'cod_mobile';
  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${className}`}
      style={{
        background: isCod
          ? 'linear-gradient(135deg, #120B16 0%, #261028 52%, #3D0D1D 100%)'
          : 'linear-gradient(135deg, #0D101B 0%, #1F1235 55%, #2D0D20 100%)',
      }}
    >
      <svg
        viewBox="0 0 320 180"
        className="absolute inset-0 w-full h-full opacity-35"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid-${gameId}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="320" height="180" fill={`url(#grid-${gameId})`} />
        <circle cx="255" cy="40" r="56" fill="#E11D48" fillOpacity="0.22" />
        <circle cx="65" cy="145" r="64" fill="#9333EA" fillOpacity="0.25" />
      </svg>

      <div className="relative z-10 flex flex-col items-center gap-2 px-4 text-center">
        <div className="w-12 h-12 rounded-xl bg-black/50 border border-white/15 flex items-center justify-center text-rose-400">
          {isCod ? <Swords className="w-6 h-6" /> : gameId === 'multiplayer' ? <Gamepad2 className="w-6 h-6 text-purple-400" /> : <Shield className="w-6 h-6" />}
        </div>
        <span className="font-display text-lg font-bold tracking-wide text-white/90">
          {title}
        </span>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090D] via-transparent to-transparent" />
    </div>
  );
};
