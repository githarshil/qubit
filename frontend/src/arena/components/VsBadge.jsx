import React from 'react';

/**
 * VsBadge Component
 * Centerpiece of the Circuit Duel VS Intro screen.
 * Uses /arena/circuit-duel-vs.svg with scale impact ring, energy burst, and orbiting particles.
 */
export default function VsBadge({
  phase = 7, // 1 to 7 from useDuelAnimation
  onClick,
  showTapToStart = true,
  className = '',
}) {
  const isEntering = phase === 5;
  const isReady = phase >= 7;

  return (
    <div className={`relative flex flex-col items-center justify-center select-none ${className}`}>
      {/* Outer Energy Pulse Rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className={`w-40 h-40 sm:w-56 sm:h-56 rounded-full border border-amber-400/30 transition-all duration-700 ${
            phase >= 5 ? 'animate-ping opacity-60' : 'opacity-0 scale-50'
          }`}
          style={{ animationDuration: '3s' }}
        />
        <div
          className={`w-32 h-32 sm:w-44 sm:h-44 rounded-full border border-[#52ddc0]/25 transition-all duration-700 ${
            phase >= 6 ? 'animate-pulse opacity-50' : 'opacity-0'
          }`}
        />
      </div>

      {/* Orbiting Quantum Electrons (Gold & Purple Atoms matching Mockup) */}
      {phase >= 4 && (
        <div className="absolute w-44 h-44 sm:w-60 sm:h-60 pointer-events-none">
          {/* Orbital path 1 */}
          <div
            className="absolute inset-0 rounded-full border border-amber-400/20"
            style={{ transform: 'rotate(-25deg) scaleY(0.4)' }}
          />
          {/* Orbiting particle 1 - gold */}
          <div
            className="absolute w-3.5 h-3.5 rounded-full bg-amber-400 shadow-[0_0_12px_#f59e0b] top-1/2 left-0 -translate-y-1/2 animate-spin-slow"
            style={{ animationDuration: '6s', transformOrigin: '90px 0' }}
          />

          {/* Orbital path 2 */}
          <div
            className="absolute inset-0 rounded-full border border-purple-400/20"
            style={{ transform: 'rotate(45deg) scaleY(0.4)' }}
          />
          {/* Orbiting particle 2 - purple */}
          <div
            className="absolute w-3.5 h-3.5 rounded-full bg-[#c084fc] shadow-[0_0_12px_#c084fc] top-1/2 right-0 -translate-y-1/2 animate-spin-reverse"
            style={{ animationDuration: '5s', transformOrigin: '-90px 0' }}
          />
        </div>
      )}

      {/* Center SVG Badge */}
      <div
        className={`relative z-10 transition-all duration-500 ease-out cursor-pointer ${
          phase < 5
            ? 'opacity-0 scale-50'
            : isEntering
            ? 'opacity-100 scale-110'
            : 'opacity-100 scale-100 hover:scale-105 active:scale-95'
        }`}
        onClick={onClick}
      >
        <img
          src="/arena/circuit-duel-vs.svg"
          alt="VS"
          className="w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44 object-contain filter drop-shadow-[0_12px_24px_rgba(245,158,11,0.35)]"
          draggable={false}
        />
      </div>

      {/* TAP TO START CTA (Warm Yellow Pill Button matching Mockup) */}
      {showTapToStart && (
        <div
          className={`mt-4 z-20 transition-all duration-500 ${
            isReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        >
          <button
            type="button"
            onClick={onClick}
            className="group relative inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-mono font-black text-xs sm:text-sm tracking-wider uppercase bg-[#f4c84b] hover:bg-[#ffb52d] text-[#0f172a] shadow-[0_6px_20px_rgba(244,200,75,0.4)] hover:shadow-[0_8px_25px_rgba(244,200,75,0.6)] hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer border border-[#ffe58f]"
          >
            <span className="text-amber-900 group-hover:scale-110 transition-transform">▶</span>
            <span>TAP TO START</span>
          </button>
        </div>
      )}
    </div>
  );
}
