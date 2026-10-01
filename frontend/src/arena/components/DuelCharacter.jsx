import React from 'react';

/**
 * DuelCharacter Component
 * Renders the authentic SVG character assets from arena/
 * - Player: quantum-explorer.svg with green holographic HUD, radar, quantum orbs, and pedestal
 * - Opponent: quantum-ai-rival.svg with purple/pink cube hologram, energy rings, AI wireframe panels, and pedestal
 */
export default function DuelCharacter({
  type = 'player', // 'player' | 'opponent'
  name = 'YOU',
  role = 'QUANTUM EXPLORER',
  isCelebrating = false,
  isDefeated = false,
  size = 'large', // 'small' | 'medium' | 'large'
  className = '',
}) {
  const isPlayer = type === 'player';
  const svgSrc = isPlayer ? '/arena/quantum-explorer.svg' : '/arena/quantum-ai-rival.svg';

  // Size configurations
  const sizeClasses = {
    small: 'w-20 h-28 sm:w-24 sm:h-32',
    medium: 'w-32 h-44 sm:w-40 sm:h-52',
    large: 'w-48 h-64 sm:w-60 sm:h-76 md:w-72 md:h-92',
  }[size] || 'w-48 h-64 sm:w-60 sm:h-76';

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      {/* Surrounding Atmospheric Holograms & Energy Pedestal (Matching Mockup) */}
      <div className="relative flex items-center justify-center">
        {/* Glowing cloud/pedestal below character */}
        <div
          className={`absolute -bottom-6 w-4/5 h-16 rounded-full blur-xl pointer-events-none opacity-60 ${
            isPlayer ? 'bg-emerald-500/40' : 'bg-purple-600/40'
          }`}
        />

        {/* Hologram Backdrop - Left (Player: HUD Reticle & Circuit Grid) */}
        {isPlayer && size !== 'small' && (
          <div className="absolute -left-12 top-4 w-32 h-32 pointer-events-none opacity-45 hidden sm:block">
            {/* Holographic HUD Grid */}
            <svg viewBox="0 0 100 100" className="w-full h-full stroke-emerald-400 fill-none" strokeWidth="1">
              <rect x="10" y="10" width="80" height="80" rx="6" strokeDasharray="3 3" opacity="0.6" />
              <line x1="10" y1="50" x2="90" y2="50" opacity="0.4" />
              <line x1="50" y1="10" x2="50" y2="90" opacity="0.4" />
              <circle cx="50" cy="50" r="28" strokeDasharray="4 2" />
              <circle cx="50" cy="50" r="12" />
              <rect x="25" y="25" width="50" height="50" rx="3" strokeWidth="1.5" />
              <text x="22" y="20" fill="#34d399" fontSize="8" fontFamily="monospace" stroke="none">AI</text>
            </svg>
          </div>
        )}

        {/* Hologram Backdrop - Right (AI: Neon Cube & Neural Matrix) */}
        {!isPlayer && size !== 'small' && (
          <div className="absolute -right-12 top-4 w-32 h-32 pointer-events-none opacity-50 hidden sm:block">
            {/* Holographic Wireframe Matrix */}
            <svg viewBox="0 0 100 100" className="w-full h-full stroke-pink-400 fill-none" strokeWidth="1">
              <rect x="15" y="15" width="70" height="70" rx="8" strokeDasharray="4 2" opacity="0.5" />
              <circle cx="50" cy="50" r="30" stroke="#f43f5e" strokeWidth="1.5" opacity="0.7" />
              {/* Isometric Hologram Cube */}
              <path d="M50 20 L75 35 L75 65 L50 80 L25 65 L25 35 Z" stroke="#ec4899" strokeWidth="1.5" />
              <line x1="50" y1="20" x2="50" y2="50" />
              <line x1="50" y1="50" x2="75" y2="65" />
              <line x1="50" y1="50" x2="25" y2="65" />
              <text x="70" y="25" fill="#f43f5e" fontSize="8" fontFamily="monospace" stroke="none">A.I.</text>
            </svg>
          </div>
        )}

        {/* Orbiting Quantum Rings */}
        <div
          className={`absolute inset-0 rounded-full border pointer-events-none opacity-30 ${
            isPlayer
              ? 'border-emerald-400/40 animate-spin-slow'
              : 'border-pink-500/40 animate-spin-reverse'
          }`}
          style={{
            animationDuration: isPlayer ? '18s' : '14s',
            transform: 'scale(1.15) rotateX(65deg)',
          }}
        />

        {/* The Original Character SVG */}
        <div
          className={`relative z-10 transition-all duration-300 ${
            isCelebrating ? 'scale-105 animate-bounce' : ''
          } ${isDefeated ? 'opacity-65 filter grayscale-[30%]' : ''}`}
        >
          <img
            src={svgSrc}
            alt={name}
            className={`${sizeClasses} object-contain filter drop-shadow-2xl transition-transform hover:scale-105`}
            draggable={false}
          />
        </div>
      </div>

      {/* Character Nameplate Badge (Matching Mockup) */}
      <div className="mt-2 text-center z-10">
        <div
          className={`px-4 py-1.5 rounded-lg border shadow-lg backdrop-blur-md inline-flex flex-col items-center justify-center min-w-[140px] ${
            isPlayer
              ? 'bg-[#062c25]/90 border-emerald-500/40 shadow-emerald-950/50'
              : 'bg-[#1e1338]/90 border-pink-500/40 shadow-purple-950/50'
          }`}
        >
          <span className="font-sans font-black text-sm sm:text-base text-slate-100 tracking-wide">
            {name}
          </span>
          <span
            className={`font-mono text-[10px] sm:text-[11px] font-bold tracking-widest uppercase ${
              isPlayer ? 'text-[#56ddbd]' : 'text-[#ff7da5]'
            }`}
          >
            {role}
          </span>
        </div>
      </div>
    </div>
  );
}
