import React from 'react';
import { Zap } from 'lucide-react';

/**
 * PlayerMiniCard Component
 * Bottom-right player overview card with Explorer avatar and live XP counter.
 * Matches the bottom right card from the mockup!
 */
export default function PlayerMiniCard({
  playerName = 'You',
  playerXP = 0,
}) {
  return (
    <div className="bg-[#062c25]/95 border border-[#52ddc0]/30 rounded-2xl p-3.5 sm:p-4 shadow-xl backdrop-blur-md select-none flex items-center gap-3">
      {/* Mini Explorer Avatar */}
      <div className="w-12 h-14 rounded-xl bg-[#063d35] border border-emerald-500/30 flex items-center justify-center p-1 relative flex-shrink-0 shadow-md">
        <img
          src="/arena/quantum-explorer.svg"
          alt={playerName}
          className="w-full h-full object-contain filter drop-shadow"
          draggable={false}
        />
      </div>

      {/* Player info */}
      <div className="flex-1">
        <h4 className="font-sans font-black text-sm text-slate-100 leading-tight">
          {playerName}
        </h4>
        <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-amber-300 mt-0.5">
          <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>{playerXP} XP</span>
        </div>
      </div>
    </div>
  );
}
