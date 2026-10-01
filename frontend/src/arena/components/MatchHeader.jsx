import React from 'react';
import { Swords, Clock } from 'lucide-react';

/**
 * MatchHeader Component
 * Status bar showing Round X/5, scores, and countdown timer.
 * Matches the exact horizontal bar from the mockup!
 */
export default function MatchHeader({
  currentRound = 1,
  totalRounds = 5,
  playerScore = 0,
  opponentScore = 0,
  timeLeft = 47,
  totalTime = 90,
  isUrgent = false,
  isWarning = false,
}) {
  const pct = Math.max(0, Math.min(100, (timeLeft / (totalTime || 1)) * 100));

  return (
    <div className="w-full bg-[#062c25]/95 border border-[#52ddc0]/30 rounded-xl px-4 py-2.5 sm:py-3 shadow-xl backdrop-blur-md flex items-center justify-between gap-4 select-none">
      {/* Left: Round & Live Score */}
      <div className="flex items-center gap-3 sm:gap-6 flex-wrap">
        <div className="inline-flex items-center gap-2">
          <Swords className="w-4 h-4 text-amber-400" />
          <span className="font-mono text-xs sm:text-sm font-black text-amber-300 tracking-wider">
            ROUND {currentRound}/{totalRounds}
          </span>
        </div>

        <div className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm font-bold">
          <span className="text-[#56ddbd]">YOU: {playerScore}</span>
          <span className="text-slate-500">—</span>
          <span className="text-[#ff7da5]">OPP: {opponentScore}</span>
        </div>
      </div>

      {/* Right: Round Timer Progress & Countdown */}
      <div className="flex items-center gap-3 min-w-[140px] sm:min-w-[220px]">
        <Clock
          className={`w-4 h-4 flex-shrink-0 transition-colors ${
            isUrgent ? 'text-rose-400 animate-spin' : isWarning ? 'text-amber-400' : 'text-[#56ddbd]'
          }`}
          style={{ animationDuration: isUrgent ? '3s' : '0s' }}
        />

        {/* Progress Track */}
        <div className="flex-1 h-2 rounded-full bg-[#021d19] overflow-hidden border border-[#52ddc0]/20">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-linear ${
              isUrgent
                ? 'bg-rose-500 animate-pulse'
                : isWarning
                ? 'bg-amber-400'
                : 'bg-gradient-to-r from-teal-400 to-[#56ddbd]'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Time Label */}
        <span
          className={`font-mono text-xs sm:text-sm font-black tabular-nums min-w-[34px] text-right ${
            isUrgent ? 'text-rose-400 animate-pulse' : isWarning ? 'text-amber-400' : 'text-slate-100'
          }`}
        >
          {timeLeft}s
        </span>
      </div>
    </div>
  );
}
