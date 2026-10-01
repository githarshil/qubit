import React from 'react';

/**
 * Atmospheric background layer for Circuit Duel Arena
 * Combines quantum-particle-field.svg with cutting mat grid markings and floating energy orbs.
 */
export default function ArenaBackground({ children, showGrid = true }) {
  return (
    <div className="relative w-full min-h-screen bg-[#063d35] text-slate-100 overflow-x-hidden">
      {/* SVG Particle field layer */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-75"
        style={{
          backgroundImage: "url('/arena/quantum-particle-field.svg')",
          backgroundPosition: 'center',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
        }}
      />

      {/* Cutting-mat style coordinate grid overlay */}
      {showGrid && (
        <div
          className="fixed inset-0 pointer-events-none z-0 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(82, 221, 192, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(82, 221, 192, 0.12) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
      )}

      {/* Subtle border coordinate ruler ticks (laboratory aesthetic) */}
      <div className="fixed top-0 left-0 right-0 h-4 pointer-events-none z-0 flex justify-between px-6 opacity-30 font-mono text-[9px] text-[#52ddc0]">
        <span>0.0</span>
        <span>1.0</span>
        <span>2.0</span>
        <span>3.0</span>
        <span>4.0</span>
        <span>5.0</span>
        <span>6.0</span>
      </div>

      {/* Content wrapper */}
      <div className="relative z-10 w-full min-h-screen flex flex-col">
        {children}
      </div>
    </div>
  );
}
