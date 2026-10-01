import React from 'react';

/**
 * Scoreboard Component
 * Displays duel match scores with colored progress gauges.
 * Matches the SCOREBOARD card in the mockup!
 */
export default function Scoreboard({
  playerScore = 0,
  opponentScore = 0,
  totalRounds = 5,
}) {
  const playerPct = Math.min(100, (playerScore / totalRounds) * 100);
  const oppPct = Math.min(100, (opponentScore / totalRounds) * 100);

  return (
    <div className="bg-[#062c25]/95 border border-[#52ddc0]/30 rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-md select-none space-y-3">
      {/* Title */}
      <div className="font-mono text-xs font-black tracking-widest text-amber-300 uppercase">
        SCOREBOARD
      </div>

      <div className="space-y-3 pt-1">
        {/* YOU Row */}
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs font-black text-[#56ddbd] w-10">YOU</span>
          <div className="flex-1 h-2 rounded-full bg-[#021d19] overflow-hidden border border-[#56ddbd]/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 to-[#56ddbd] transition-all duration-500 shadow-[0_0_8px_#56ddbd]"
              style={{ width: `${Math.max(playerScore > 0 ? 15 : 0, playerPct)}%` }}
            />
          </div>
          <span className="font-mono text-sm font-black text-slate-100 tabular-nums w-4 text-right">
            {playerScore}
          </span>
        </div>

        {/* OPP Row */}
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs font-black text-[#ff7da5] w-10">OPP</span>
          <div className="flex-1 h-2 rounded-full bg-[#021d19] overflow-hidden border border-[#ff7da5]/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-600 to-[#ff7da5] transition-all duration-500 shadow-[0_0_8px_#ff7da5]"
              style={{ width: `${Math.max(opponentScore > 0 ? 15 : 0, oppPct)}%` }}
            />
          </div>
          <span className="font-mono text-sm font-black text-slate-100 tabular-nums w-4 text-right">
            {opponentScore}
          </span>
        </div>
      </div>
    </div>
  );
}
