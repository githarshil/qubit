import React, { useState } from 'react';
import { ArrowLeft, Swords } from 'lucide-react';
import DuelCharacter from './DuelCharacter';
import VsBadge from './VsBadge';
import { useDuelAnimation } from '../hooks/useDuelAnimation';

/**
 * DuelIntro Component — Page 2: VS Intro Screen
 * Faithfully matches the top half of the mockup reference!
 */
export default function DuelIntro({
  gameMode = 'pvai',
  opponentProfile = { name: 'Qubit Apprentice', title: 'QUANTUM APPRENTICE' },
  onStartMatch,
  onBack,
}) {
  const { phase, isReadyToStart } = useDuelAnimation(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleStart = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);

    // Cinematic burst transition before entering circuit workbench
    setTimeout(() => {
      onStartMatch();
    }, 600);
  };

  const modeLabel = gameMode === 'pvp' ? 'PVP' : 'PVA.I.';

  return (
    <div className="relative w-full flex flex-col items-center justify-between min-h-[580px] lg:min-h-[640px] px-4 py-4 overflow-hidden select-none">
      {/* Top Header Bar */}
      <div className="w-full max-w-7xl flex items-center justify-between z-20 mb-2">
        {/* Back Button */}
        <button
          type="button"
          onClick={onBack}
          className="btn-ghost-tactile px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 bg-[#072d27]/80 hover:bg-[#0c443b] border border-[#52ddc0]/30 text-slate-200 transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>

        {/* Centered Matchup Tag (Matching Mockup) */}
        <div
          className={`transition-all duration-500 ${
            phase >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
          }`}
        >
          <div className="inline-flex items-center gap-2 bg-[#faf7ed] text-slate-900 px-4 py-1.5 rounded-md shadow-md border-b-2 border-r-2 border-amber-900/30">
            <Swords className="w-4 h-4 text-amber-600" />
            <span className="font-mono text-xs sm:text-sm font-extrabold tracking-widest uppercase">
              CIRCUIT DUEL // {modeLabel} MATCH
            </span>
          </div>
        </div>

        {/* Balance Spacer */}
        <div className="w-20 hidden sm:block" />
      </div>

      {/* Main Face-Off Arena (Player vs Opponent with VS in Center) */}
      <div className="relative w-full max-w-6xl flex-1 grid grid-cols-1 md:grid-cols-3 items-end justify-items-center gap-4 sm:gap-6 pb-6">
        {/* Left: Player (Quantum Explorer) */}
        <div
          className={`w-full flex justify-center transition-all duration-700 ease-out order-2 md:order-1 ${
            phase >= 2 ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-16'
          }`}
        >
          <DuelCharacter
            type="player"
            name="YOU"
            role="QUANTUM EXPLORER"
            size="large"
          />
        </div>

        {/* Center: Glowing VS Centerpiece + Tap to Start */}
        <div className="w-full flex flex-col items-center justify-center order-1 md:order-2 my-auto">
          <VsBadge
            phase={phase}
            onClick={isReadyToStart ? handleStart : undefined}
            showTapToStart={isReadyToStart}
          />
        </div>

        {/* Right: Opponent (AI Rival / Player 2) */}
        <div
          className={`w-full flex justify-center transition-all duration-700 ease-out order-3 ${
            phase >= 3 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-16'
          }`}
        >
          <DuelCharacter
            type="opponent"
            name={opponentProfile.name || 'Qubit Apprentice'}
            role={opponentProfile.title || 'QUANTUM APPRENTICE'}
            size="large"
          />
        </div>
      </div>

      {/* Cinematic Flash / Burst Transition when TAP TO START is clicked */}
      {isTransitioning && (
        <div className="fixed inset-0 z-50 bg-[#063d35] flex flex-col items-center justify-center animate-fade-in">
          <div className="w-20 h-20 rounded-full border-4 border-amber-400 border-t-transparent animate-spin mb-4" />
          <div className="font-mono text-lg sm:text-2xl font-black text-amber-300 tracking-widest uppercase animate-pulse">
            QUANTUM MATCH INITIALIZING...
          </div>
          <div className="font-mono text-xs text-[#52ddc0] mt-2">
            Loading Target Statevector // Synchronizing Registers
          </div>
        </div>
      )}
    </div>
  );
}
