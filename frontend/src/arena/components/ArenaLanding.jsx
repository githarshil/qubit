import React from 'react';
import { Swords, Bot, Users, ChevronRight, ArrowLeft, Zap, Shield, Sparkles } from 'lucide-react';
import NovaMascot from '../../components/NovaMascot';

/**
 * ArenaLanding Component — Page 1: Arena Landing
 * Upgrades the landing experience into an exciting quantum battle hub.
 */
export default function ArenaLanding({
  onSelectMode,
  onBack,
  playerXP = 300,
  winStreak = 0,
}) {
  return (
    <div className="relative w-full flex-1 flex flex-col items-center justify-center px-4 py-8 select-none">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className="absolute top-4 left-4 z-20 btn-ghost-tactile px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 bg-[#072d27]/80 hover:bg-[#0c443b] border border-[#52ddc0]/30 text-slate-200 transition-all cursor-pointer shadow-md"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back
      </button>

      {/* Floating Ambient Gates in Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-25">
        <div className="absolute top-12 left-16 px-3 py-1.5 rounded bg-purple-600/30 border border-purple-400 font-mono text-xs font-bold animate-float">
          H
        </div>
        <div className="absolute top-24 right-20 px-3 py-1.5 rounded bg-amber-600/30 border border-amber-400 font-mono text-xs font-bold animate-float-delayed">
          ●—⊕
        </div>
        <div className="absolute bottom-20 left-28 px-3 py-1.5 rounded bg-cyan-600/30 border border-cyan-400 font-mono text-xs font-bold animate-float">
          X
        </div>
        <div className="absolute bottom-16 right-32 px-3 py-1.5 rounded bg-rose-600/30 border border-rose-400 font-mono text-xs font-bold animate-float-delayed">
          Z
        </div>
      </div>

      <div className="relative z-10 max-w-4xl w-full text-center space-y-8">
        {/* Title Header with Scrapbook Personality */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 bg-[#faf7ed] text-slate-900 px-4 py-1.5 rounded-sm shadow-md border-b-2 border-r-2 border-amber-900/30 -rotate-1">
            <Swords className="w-4 h-4 text-amber-600" />
            <span className="font-mono text-xs font-extrabold tracking-widest uppercase text-slate-900">
              COMPETITIVE ARENA // LIVE MATCHES
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-100 leading-tight">
            <span className="relative inline-block">
              <span
                className="relative z-10 inline-block bg-[#faf7ed] text-slate-950 font-black px-6 py-2 -rotate-1 shadow-paper rounded-sm border-b-3 border-r-3 border-amber-900/30"
                style={{ boxShadow: '2px 6px 14px rgba(0,0,0,0.35)' }}
              >
                Circuit Duel
              </span>
              <span className="absolute -inset-1.5 bg-[#52ddc0]/30 rounded -rotate-2 -z-0 blur-xs" />
            </span>
          </h1>

          <p className="text-sm sm:text-base text-emerald-100/90 font-sans max-w-lg mx-auto leading-relaxed">
            THIS IS WHERE QUANTUM BATTLES HAPPEN.
            <br />
            <span className="text-xs text-[#52ddc0] font-mono">
              Build the target quantum state faster and with higher fidelity than your rival.
            </span>
          </p>

          {/* Quick Stats Pill */}
          <div className="inline-flex items-center gap-4 bg-[#062c25]/80 px-4 py-1.5 rounded-full border border-emerald-500/30 font-mono text-xs text-slate-200">
            <span className="flex items-center gap-1.5 text-amber-300 font-bold">
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> {playerXP} XP
            </span>
            <span className="text-slate-600">•</span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <Shield className="w-3.5 h-3.5" /> Best of 5 Rounds
            </span>
            {winStreak > 0 && (
              <>
                <span className="text-slate-600">•</span>
                <span className="text-orange-400 font-bold">🔥 {winStreak} Streak</span>
              </>
            )}
          </div>
        </div>

        {/* Game Mode Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto pt-2">
          {/* Card 1: Player vs Player */}
          <button
            type="button"
            onClick={() => onSelectMode('pvp')}
            className="group relative bg-[#faf7ed] text-slate-900 p-6 rounded-2xl border-2 border-emerald-600/30 shadow-xl hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer text-left overflow-hidden flex flex-col justify-between"
          >
            {/* Ambient Corner Accent */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-bl-full pointer-events-none transition-transform group-hover:scale-125" />

            <div>
              {/* Header Badge */}
              <div className="flex items-center justify-between mb-3">
                <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-black tracking-wider uppercase border border-emerald-300">
                  <Users className="w-3.5 h-3.5" /> MULTIPLAYER
                </div>
                <span className="font-mono text-[10px] font-bold text-emerald-700 uppercase">HEAD-TO-HEAD</span>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-black text-slate-900 tracking-tight group-hover:text-emerald-800 transition-colors">
                ⚔️ Player vs Player
              </h2>
              <p className="text-xs text-slate-600 font-sans mt-1.5 leading-relaxed">
                Challenge another quantum learner in real-time. Same target, same timer, highest fidelity wins.
              </p>

              {/* Face-off mini preview (Explorer vs AI Rival SVGs) */}
              <div className="mt-5 p-3 rounded-xl bg-[#063d35]/10 border border-emerald-900/15 flex items-center justify-center gap-4">
                <img
                  src="/arena/quantum-explorer.svg"
                  alt="Player"
                  className="w-14 h-18 object-contain filter drop-shadow group-hover:scale-105 transition-transform"
                />
                <img
                  src="/arena/circuit-duel-vs.svg"
                  alt="VS"
                  className="w-10 h-10 object-contain filter drop-shadow group-hover:rotate-12 transition-transform"
                />
                <img
                  src="/arena/quantum-ai-rival.svg"
                  alt="Rival"
                  className="w-14 h-18 object-contain filter drop-shadow group-hover:scale-105 transition-transform"
                />
              </div>
            </div>

            {/* Bottom Button Row */}
            <div className="mt-6 flex items-center justify-between pt-3 border-t border-amber-900/15">
              <span className="font-mono text-xs font-extrabold text-emerald-800 tracking-wider">
                ENTER ARENA
              </span>
              <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center group-hover:translate-x-1 transition-transform shadow-md">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </button>

          {/* Card 2: Player vs AI */}
          <button
            type="button"
            onClick={() => onSelectMode('pvai')}
            className="group relative bg-[#faf7ed] text-slate-900 p-6 rounded-2xl border-2 border-purple-600/30 shadow-xl hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer text-left overflow-hidden flex flex-col justify-between"
          >
            {/* Ambient Corner Accent */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-bl-full pointer-events-none transition-transform group-hover:scale-125" />

            <div>
              {/* Header Badge */}
              <div className="flex items-center justify-between mb-3">
                <div className="inline-flex items-center gap-1.5 bg-purple-100 text-purple-900 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-black tracking-wider uppercase border border-purple-300">
                  <Bot className="w-3.5 h-3.5" /> SINGLE PLAYER
                </div>
                <span className="font-mono text-[10px] font-bold text-purple-700 uppercase">3 DIFFICULTIES</span>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-black text-slate-900 tracking-tight group-hover:text-purple-800 transition-colors">
                🤖 Player vs AI
              </h2>
              <p className="text-xs text-slate-600 font-sans mt-1.5 leading-relaxed">
                Battle an adaptive quantum opponent. Watch the AI analyze, plan, place gates, and simulate in real time.
              </p>

              {/* AI Character preview (Large AI Rival SVG) */}
              <div className="mt-5 p-3 rounded-xl bg-[#2a1348]/10 border border-purple-900/15 flex items-center justify-center gap-4">
                <img
                  src="/arena/quantum-ai-rival.svg"
                  alt="AI Rival"
                  className="w-16 h-20 object-contain filter drop-shadow group-hover:scale-110 transition-transform"
                />
                <div className="flex flex-col gap-1">
                  <div className="font-sans font-black text-xs text-purple-950">Qubit Apprentice</div>
                  <div className="font-mono text-[10px] text-pink-600 font-bold">QUANTUM AI</div>
                  <div className="flex gap-1 mt-1">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-200/70 text-emerald-900 text-[9px] font-mono font-bold">Apprentice</span>
                    <span className="px-1.5 py-0.5 rounded bg-amber-200/70 text-amber-900 text-[9px] font-mono font-bold">Master</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Button Row */}
            <div className="mt-6 flex items-center justify-between pt-3 border-t border-amber-900/15">
              <span className="font-mono text-xs font-extrabold text-purple-800 tracking-wider">
                CHOOSE DIFFICULTY
              </span>
              <div className="w-8 h-8 rounded-full bg-purple-700 text-white flex items-center justify-center group-hover:translate-x-1 transition-transform shadow-md">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </button>
        </div>

        {/* Footer Note */}
        <div className="flex items-center justify-center gap-2 pt-4">
          <NovaMascot size="xs" state="idle" />
          <span className="text-xs font-mono text-emerald-300/80">
            Powered by genuine quantum statevector simulation. 0.98+ fidelity required to verify.
          </span>
        </div>
      </div>
    </div>
  );
}
