import React from 'react';
import { Zap, Trophy, ChevronRight, Swords } from 'lucide-react';
import Stamp from '../../components/Stamp';

/**
 * RoundTransition Component
 * Smooth round conclusion screen transitioning cleanly to the next round.
 */
export default function RoundTransition({
  currentRound = 1,
  totalRounds = 5,
  roundResult, // { winner, xpGained, eloGained, fidelity, correct, timedOut }
  playerScore = 0,
  opponentScore = 0,
  onNextRound,
}) {
  const won = roundResult?.winner === 'player';
  const draw = roundResult?.winner === 'none';
  const isMatchOver = playerScore >= 3 || opponentScore >= 3 || currentRound >= totalRounds;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#faf7ed] text-slate-900 rounded-3xl p-6 sm:p-8 border-3 border-amber-900/30 shadow-2xl overflow-hidden space-y-6 animate-panel-pop text-center">
        {/* Paper grain */}
        <div className="absolute inset-0 paper-grain pointer-events-none opacity-40 rounded-3xl" />

        <div className="relative z-10 space-y-5">
          {/* Tag */}
          <div className="inline-flex items-center gap-2 bg-[#063d35] text-[#52ddc0] px-3.5 py-1 rounded-full font-mono text-xs font-bold uppercase tracking-wider">
            <Swords className="w-3.5 h-3.5" /> ROUND {currentRound} COMPLETE
          </div>

          {/* Stamp Result */}
          <div className="flex justify-center">
            <Stamp
              text={won ? '✓ ROUND WON' : draw ? 'ROUND DRAW' : 'OPPONENT WON ROUND'}
              color={won ? 'green' : draw ? 'blue' : 'red'}
              rotation={won ? '-rotate-2' : 'rotate-1'}
              animate
            />
          </div>

          {/* Rewards */}
          {won && (
            <div className="flex items-center justify-center gap-4 pt-1">
              <div className="bg-[#ede5ce] px-4 py-2 rounded-xl border border-amber-900/20 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-600 fill-amber-500" />
                <span className="font-mono text-xs font-black text-amber-900">
                  +{roundResult?.xpGained || 150} XP
                </span>
              </div>
              <div className="bg-[#ede5ce] px-4 py-2 rounded-xl border border-amber-900/20 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-emerald-600" />
                <span className="font-mono text-xs font-black text-emerald-900">
                  +{roundResult?.eloGained || 22} ELO
                </span>
              </div>
            </div>
          )}

          {/* Score Snapshot */}
          <div className="bg-[#062c25] rounded-xl p-4 text-slate-100 flex items-center justify-around font-mono">
            <div className="text-center">
              <span className="text-[10px] text-[#52ddc0] font-bold block uppercase">YOU</span>
              <span className="text-3xl font-black text-white">{playerScore}</span>
            </div>
            <span className="text-xl text-slate-500 font-bold">—</span>
            <div className="text-center">
              <span className="text-[10px] text-[#ff7da5] font-bold block uppercase">OPPONENT</span>
              <span className="text-3xl font-black text-white">{opponentScore}</span>
            </div>
          </div>

          {/* Next Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={onNextRound}
              className="w-full py-3.5 rounded-xl font-mono text-sm font-black uppercase tracking-wider bg-[#047857] hover:bg-[#065f46] text-white flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all cursor-pointer"
            >
              <span>{isMatchOver ? 'VIEW FINAL RESULTS' : `PROCEED TO ROUND ${currentRound + 1}`}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
