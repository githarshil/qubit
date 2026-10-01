import React from 'react';

/**
 * TargetStateCard Component
 * Displays the current round's target quantum state and an animated visual quantum representation.
 * Faithfully matches the TARGET STATE card in the mockup!
 */
export default function TargetStateCard({ target }) {
  if (!target) return null;

  const isEntangled = target.id?.startsWith('bell') || target.id === 'entangled-phase';
  const isSwap = target.id?.includes('swap');

  const difficultyColor = {
    beginner: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    intermediate: 'bg-[#bbf7d0] text-emerald-950 border-emerald-400',
    advanced: 'bg-rose-100 text-rose-800 border-rose-300',
  }[target.difficulty] || 'bg-amber-100 text-amber-800 border-amber-300';

  return (
    <div className="bg-[#faf7ed] text-slate-900 rounded-2xl p-4 sm:p-5 border-2 border-amber-900/20 shadow-xl relative overflow-hidden select-none">
      {/* Paper texture overlay */}
      <div className="absolute inset-0 paper-grain pointer-events-none opacity-40 rounded-2xl" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Left: Target details */}
        <div className="flex-1 space-y-2">
          {/* Header row */}
          <div className="flex items-center gap-2">
            <span className="text-rose-500 font-bold text-base">🎯</span>
            <span className="font-mono text-xs font-black text-amber-900 tracking-wider uppercase">
              TARGET STATE
            </span>
            <span
              className={`font-mono text-[10px] font-black px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${difficultyColor}`}
            >
              {target.difficulty || 'INTERMEDIATE'}
            </span>
          </div>

          {/* Target Title */}
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {target.title}
          </h2>

          {/* Mathematical Formula Pill */}
          <div className="inline-block bg-[#ede9fe] text-[#5b21b6] font-mono text-xs sm:text-sm font-bold px-3 py-1.5 rounded-lg border border-[#ddd6fe] shadow-xs">
            {target.notation}
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-slate-600 font-sans leading-relaxed max-w-md pt-0.5">
            {target.description}
          </p>
        </div>

        {/* Right: Visual Quantum State Representation (Entangled Spheres with Infinity Beam) */}
        <div className="w-full md:w-56 h-28 sm:h-32 bg-[#e0f2fe]/70 border border-[#7dd3fc] rounded-xl flex flex-col items-center justify-center p-2 relative overflow-hidden shadow-inner flex-shrink-0">
          {/* Background subtle radial glow */}
          <div className="absolute inset-0 bg-gradient-to-r from-sky-400/10 via-cyan-400/20 to-sky-400/10" />

          {isEntangled ? (
            /* Entangled Pair (Matching Mockup with two spheres and infinity bridge) */
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              <div className="flex items-center justify-center gap-3 relative w-full">
                {/* Left Qubit Sphere */}
                <div className="relative flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-sky-600 to-cyan-300 shadow-[0_0_15px_rgba(14,165,233,0.5)] border border-sky-200 relative overflow-hidden animate-pulse">
                    {/* Sphere coordinates / grid lines */}
                    <div className="absolute inset-0 rounded-full border border-sky-100/40" style={{ transform: 'scaleX(0.4)' }} />
                    <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-sky-100/50" />
                  </div>
                  <span className="absolute -top-3 font-mono text-[9px] font-bold text-sky-800">q[0]</span>
                </div>

                {/* Glowing Infinity Entanglement Link (●—∞—●) */}
                <div className="relative flex items-center justify-center z-10 px-1">
                  <div className="w-12 h-[2px] bg-cyan-400 shadow-[0_0_8px_#38bdf8]" />
                  <span className="absolute text-cyan-500 font-bold text-lg animate-pulse filter drop-shadow">
                    ∞
                  </span>
                </div>

                {/* Right Qubit Sphere */}
                <div className="relative flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-sky-600 to-cyan-300 shadow-[0_0_15px_rgba(14,165,233,0.5)] border border-sky-200 relative overflow-hidden animate-pulse">
                    <div className="absolute inset-0 rounded-full border border-sky-100/40" style={{ transform: 'scaleX(0.4)' }} />
                    <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-sky-100/50" />
                  </div>
                  <span className="absolute -top-3 font-mono text-[9px] font-bold text-sky-800">q[1]</span>
                </div>
              </div>

              {/* State label below */}
              <span className="font-mono text-[10px] font-bold text-sky-900 mt-2">
                |00⟩ + |11⟩
              </span>
            </div>
          ) : isSwap ? (
            /* SWAP State Visualization */
            <div className="flex flex-col items-center justify-center">
              <div className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-full bg-emerald-500 text-white font-mono text-xs font-bold flex items-center justify-center shadow-md">
                  |1⟩
                </div>
                <div className="text-xl text-teal-600 font-bold animate-pulse">⇄</div>
                <div className="w-9 h-9 rounded-full bg-sky-500 text-white font-mono text-xs font-bold flex items-center justify-center shadow-md">
                  |0⟩
                </div>
              </div>
              <span className="font-mono text-[10px] font-bold text-teal-900 mt-1">SWAP STATE</span>
            </div>
          ) : (
            /* Single Qubit Superposition Sphere */
            <div className="flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-600 to-pink-300 shadow-[0_0_12px_rgba(168,85,247,0.4)] border border-purple-200 relative flex items-center justify-center">
                <div className="w-full h-[1px] bg-white/60 absolute" />
                <div className="h-full w-[1px] bg-white/60 absolute" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-300 shadow-sm" />
              </div>
              <span className="font-mono text-[10px] font-bold text-purple-900 mt-1">
                {target.notation.split('=')[0] || target.notation}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
