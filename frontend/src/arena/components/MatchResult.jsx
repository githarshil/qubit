import React, { useEffect, useState } from 'react';
import { Zap, Trophy, RefreshCw, ArrowLeft, Flame, Sparkles } from 'lucide-react';
import triggerConfetti from '../../utils/confetti';
import DuelCharacter from './DuelCharacter';

/**
 * MatchResult Component — Victory / Defeat Screen
 * Prominent character celebration, animated XP & ELO counters, and rematch flow.
 */
export default function MatchResult({
  playerScore = 3,
  opponentScore = 2,
  playerXP = 150,
  playerELO = 24,
  winStreak = 1,
  opponentProfile = { name: 'Qubit Apprentice', title: 'QUANTUM APPRENTICE' },
  onRematch,
  onReturnToArena,
}) {
  const isVictory = playerScore >= opponentScore;
  const [animatedXP, setAnimatedXP] = useState(0);
  const [animatedELO, setAnimatedELO] = useState(0);

  // Trigger celebration confetti on victory
  useEffect(() => {
    if (isVictory) {
      triggerConfetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#52ddc0', '#f4c84b', '#ff7da5', '#38bdf8'],
      });
    }

    // Number counting animation
    let currentXP = 0;
    let currentELO = 0;
    const interval = setInterval(() => {
      currentXP = Math.min(playerXP, currentXP + Math.ceil(playerXP / 20));
      currentELO = Math.min(playerELO, currentELO + Math.ceil(playerELO / 20));
      setAnimatedXP(currentXP);
      setAnimatedELO(currentELO);

      if (currentXP >= playerXP && currentELO >= playerELO) {
        clearInterval(interval);
      }
    }, 40);

    return () => clearInterval(interval);
  }, [isVictory, playerXP, playerELO]);

  return (
    <div className="relative w-full flex-1 flex flex-col items-center justify-center px-4 py-8 select-none animate-fade-in">
      {/* Background Energy Glow */}
      <div
        className={`absolute w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-25 ${
          isVictory ? 'bg-emerald-500' : 'bg-purple-600'
        }`}
      />

      <div className="relative z-10 max-w-xl w-full text-center space-y-6 animate-panel-pop">
        {/* Banner Tag */}
        <div className="space-y-2">
          <div className="text-4xl animate-bounce">
            {isVictory ? '⚡' : '💫'}
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-100 uppercase">
            {isVictory ? 'VICTORY — YOU WIN' : 'MATCH OVER'}
          </h1>
          <div className="w-20 h-1 bg-amber-400 mx-auto rounded-full mt-2" />
        </div>

        {/* Prominent Character Showcase */}
        <div className="flex items-center justify-center gap-6 py-2">
          {/* Winner is prominent */}
          <div className={`transition-transform duration-500 ${isVictory ? 'scale-110 z-10' : 'scale-90 opacity-60'}`}>
            <DuelCharacter
              type="player"
              name="YOU"
              role="QUANTUM EXPLORER"
              size="medium"
              isCelebrating={isVictory}
              isDefeated={!isVictory}
            />
          </div>

          {/* Opponent */}
          <div className={`transition-transform duration-500 ${!isVictory ? 'scale-110 z-10' : 'scale-90 opacity-60'}`}>
            <DuelCharacter
              type="opponent"
              name={opponentProfile.name || 'Qubit Apprentice'}
              role={opponentProfile.title || 'QUANTUM APPRENTICE'}
              size="medium"
              isCelebrating={!isVictory}
              isDefeated={isVictory}
            />
          </div>
        </div>

        {/* Final Score Card */}
        <div className="bg-[#062c25]/95 border border-[#52ddc0]/30 rounded-2xl p-5 shadow-2xl backdrop-blur-md">
          <div className="font-mono text-xs font-black tracking-widest text-amber-300 uppercase mb-3">
            FINAL SCORE
          </div>
          <div className="flex items-center justify-center gap-6 font-mono">
            <div className="text-center">
              <span className="text-4xl sm:text-5xl font-black text-[#56ddbd]">{playerScore}</span>
              <span className="text-[11px] text-slate-400 font-bold block mt-1 uppercase">YOU</span>
            </div>
            <span className="text-3xl font-bold text-slate-600">—</span>
            <div className="text-center">
              <span className="text-4xl sm:text-5xl font-black text-[#ff7da5]">{opponentScore}</span>
              <span className="text-[11px] text-slate-400 font-bold block mt-1 uppercase">OPP</span>
            </div>
          </div>
        </div>

        {/* Rewards Row */}
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <div className="bg-[#062c25]/90 border border-amber-400/40 px-5 py-2.5 rounded-xl flex items-center gap-2.5 shadow-lg">
            <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
            <span className="font-mono text-base font-black text-amber-300">
              +{animatedXP} XP
            </span>
          </div>

          <div className="bg-[#062c25]/90 border border-emerald-400/40 px-5 py-2.5 rounded-xl flex items-center gap-2.5 shadow-lg">
            <Trophy className="w-5 h-5 text-emerald-400" />
            <span className="font-mono text-base font-black text-emerald-300">
              +{animatedELO} ELO
            </span>
          </div>

          {isVictory && winStreak > 0 && (
            <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white font-mono text-xs font-black px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-lg">
              <Flame className="w-4 h-4 fill-white" />
              <span>{winStreak} WIN STREAK</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onRematch}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-mono text-xs font-black uppercase tracking-wider bg-[#f4c84b] hover:bg-[#ffb52d] text-slate-950 flex items-center justify-center gap-2 shadow-xl hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer border border-[#ffe58f]"
          >
            <RefreshCw className="w-4 h-4" /> REMATCH
          </button>

          <button
            type="button"
            onClick={onReturnToArena}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-mono text-xs font-black uppercase tracking-wider bg-[#072d27] hover:bg-[#0c443b] text-slate-200 border border-[#52ddc0]/30 flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> RETURN TO ARENA
          </button>
        </div>
      </div>
    </div>
  );
}
