import React from 'react';
import { CURRICULUM } from '../data/curriculum';
import Pushpin from '../components/Pushpin';
import Tape from '../components/Tape';
import Stamp from '../components/Stamp';
import NovaMascot from '../components/NovaMascot';
import { calculateLevelProgress } from '../utils/progression';
import { 
  Atom, 
  Award, 
  Lock, 
  ArrowRight, 
  BookOpen, 
  Cpu, 
  LogOut,
  Zap,
  User
} from 'lucide-react';

export default function DashboardPage({ 
  user, 
  userProgress, 
  onSelectLevel, 
  onSelectMission, 
  onGoToProfile,
  onSignOut,
  onGoToHero
}) {
  const levels = CURRICULUM.levels;

  // Calculate dynamic status based on user progress
  const hasCompletedBellState = userProgress?.completedChallenges?.includes('bell-state');
  const currentXP = userProgress?.xp || (hasCompletedBellState ? 450 : 300);
  const lvlProg = calculateLevelProgress(currentXP);

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
      {/* Top Header / Dossier Bar */}
      <header className="relative bg-dot-paper rounded-2xl p-4 md:p-6 shadow-paper border-2 border-amber-300 text-slate-800 mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <Pushpin color="red" className="absolute -top-3 left-8" />
        <Pushpin color="gold" className="absolute -top-3 right-8" />
        <Tape position="top" angle="rotate-2" className="-top-3 left-1/2 -translate-x-1/2 w-36" />

        {/* Brand & Identity */}
        <div className="flex items-center gap-3.5">
          <img 
            src="/favicon.svg" 
            alt="Quantum Quest Logo" 
            className="w-12 h-12 rounded-xl shadow border-2 border-[#166557] object-contain" 
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 font-sans">QUANTUM QUEST</h1>
              <span className="text-[10px] font-mono font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded border border-amber-300">
                LAB v1.0
              </span>
            </div>
            <div className="text-xs text-slate-600 font-hand text-base flex items-center gap-2 flex-wrap">
              <button 
                onClick={onGoToProfile}
                className="hover:text-amber-900 transition-colors text-left"
                title="Open Cadet Profile Dossier"
              >
                Cadet: <strong className="text-slate-900 underline decoration-amber-400 decoration-wavy underline-offset-2">{user?.email?.split('@')[0] || 'Explorer'}</strong> | Lab Sector 07
              </button>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] bg-cyan-100 text-cyan-900 px-2 py-0.5 rounded-full border border-cyan-300 font-semibold">
                <NovaMascot size="xs" state="idle" /> NOVA Online
              </span>
            </div>
          </div>
        </div>

        {/* Gamification Progress: XP, Level, Badges */}
        <div className="flex items-center gap-4 flex-wrap">
          {/* XP Bar */}
          <div className="bg-white/90 border border-amber-200 rounded-xl px-4 py-2 shadow-sm min-w-[170px]">
            <div className="flex justify-between text-xs font-mono font-bold text-slate-700 mb-1">
              <span className="flex items-center gap-1 text-amber-600">
                <Zap className="w-3.5 h-3.5 fill-amber-500" /> {currentXP} XP
              </span>
              <span className="text-slate-500 font-bold">LVL {lvlProg.level}</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full transition-all duration-700 rounded-full"
                style={{ width: `${lvlProg.percentage}%` }}
              />
            </div>
          </div>

          {/* Badges / Dossier / Actions */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-xl font-mono text-xs font-bold shadow-sm">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>{hasCompletedBellState ? '2 BADGES' : '1 BADGE'}</span>
            </div>

            {onGoToProfile && (
              <button
                onClick={onGoToProfile}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 rounded-xl font-mono text-xs font-bold shadow-sm transition-all hover:scale-105 active:scale-95"
                title="View Quantum Player Dossier & Profile"
              >
                <User className="w-4 h-4 text-amber-800" />
                <span>DOSSIER</span>
              </button>
            )}

            {onGoToHero && (
              <button
                onClick={onGoToHero}
                className="px-3 py-2 text-xs font-mono font-bold text-slate-700 hover:text-slate-950 bg-white/90 hover:bg-white rounded-xl transition-all border border-slate-300 shadow-sm flex items-center gap-1.5"
                title="Return to Hero Section"
              >
                <span>← Hero</span>
              </button>
            )}

            <button
              onClick={onSignOut}
              className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-slate-200 hover:border-rose-200"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Roadmap Board Title */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <div className="inline-block px-3 py-1 bg-amber-400/20 text-amber-300 font-mono text-xs font-bold rounded-lg border border-amber-400/30 mb-2">
            EXPEDITION LOGBOOK
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Quantum Research Sectors</h2>
        </div>
        <p className="font-hand text-slate-300 text-lg">
          Pinned notes & field experiments across the quantum continuum
        </p>
      </div>

      {/* Sector Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {levels.map((lvl) => {
          const isCompleted = lvl.number <= 2 || (lvl.id === 'level-3' && hasCompletedBellState);
          const isActive = lvl.id === 'level-3' && !hasCompletedBellState;
          const isLocked = lvl.number >= 4 && !hasCompletedBellState;

          return (
            <div
              key={lvl.id}
              className={`relative rounded-2xl p-5 shadow-paper transition-all duration-300 flex flex-col justify-between ${lvl.rotation} ${
                isActive
                  ? 'bg-dot-paper border-2 border-amber-400 ring-4 ring-amber-400/30 shadow-paper-lift -translate-y-1'
                  : isCompleted
                  ? 'bg-dot-paper border border-slate-300 opacity-95 hover:scale-[1.02]'
                  : 'bg-dot-paper-dark border border-slate-700 opacity-70 cursor-not-allowed'
              }`}
            >
              {/* Pushpin & Tape */}
              <Pushpin 
                color={isActive ? 'gold' : isCompleted ? 'green' : 'silver'} 
                className="absolute -top-2.5 left-1/2 -translate-x-1/2" 
              />
              <Tape 
                position="top" 
                angle={lvl.number % 2 === 0 ? 'rotate-2' : '-rotate-2'} 
                color={isActive ? '#fde68a' : '#ece4ce'} 
                className="-top-2.5 right-4 w-20" 
              />

              <div>
                {/* Sector Number & Badge */}
                <div className="flex justify-between items-start mb-3 pt-2">
                  <span className="font-mono text-xs font-bold text-slate-500 uppercase">
                    SECTOR {lvl.number}
                  </span>
                  {isCompleted ? (
                    <Stamp text="MASTERED" color="green" />
                  ) : isActive ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                      ACTIVE EXPEDITION
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
                      <Lock className="w-3 h-3" /> LOCKED
                    </span>
                  )}
                </div>

                {/* Title & Subtitle */}
                <h3 className={`text-xl font-bold font-sans ${isLocked ? 'text-slate-400' : 'text-slate-900'}`}>
                  {lvl.title}
                </h3>
                <p className="text-xs font-hand text-amber-900 text-base mb-3">
                  {lvl.subtitle}
                </p>

                {/* Description */}
                <p className={`text-xs leading-relaxed mb-4 ${isLocked ? 'text-slate-400' : 'text-slate-600'}`}>
                  {lvl.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-200/60 mt-auto">
                {isActive ? (
                  <div className="space-y-2">
                    <button
                      onClick={() => onSelectMission(CURRICULUM.challenge)}
                      className="w-full py-2.5 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-mono text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 hover:scale-105 active:scale-95"
                    >
                      <span>🚀 ENTER BELL MISSION</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onSelectLevel(lvl)}
                      className="w-full py-1.5 px-3 bg-white hover:bg-amber-50 text-slate-700 font-mono text-[11px] font-semibold rounded-lg border border-amber-300 transition-all flex items-center justify-center gap-1"
                    >
                      <BookOpen className="w-3 h-3" /> Read Lesson Notes
                    </button>
                  </div>
                ) : isCompleted ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => onSelectLevel(lvl)}
                      className="flex-1 py-2 px-2 bg-white hover:bg-slate-100 text-slate-800 font-mono text-xs font-semibold rounded-lg border border-slate-300 transition-all flex items-center justify-center gap-1"
                    >
                      <BookOpen className="w-3 h-3 text-emerald-600" /> Review Notes
                    </button>
                    {lvl.id === 'level-3' && (
                      <button
                        onClick={() => onSelectMission(CURRICULUM.challenge)}
                        className="py-2 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold rounded-lg shadow-sm transition-all flex items-center justify-center gap-1"
                        title="Replay Bell State Lab"
                      >
                        <Cpu className="w-3.5 h-3.5" /> Replay
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-2 text-xs font-mono text-slate-400 flex items-center justify-center gap-1">
                    <Lock className="w-3.5 h-3.5" /> Requires Sector 3 Pass
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Lab Desk Feature Banner: The Bell State Challenge Spotlight */}
      <div className="relative bg-[#06332c]/95 rounded-2xl p-6 md:p-8 border-2 border-[#1a6859] shadow-2xl overflow-hidden backdrop-blur-sm">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 font-mono text-xs font-bold border border-cyan-400/30">
                ACTIVE LAB MISSION
              </span>
              <span className="text-xs font-mono text-slate-400">+150 XP REWARD</span>
            </div>
            <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
              Create a Bell State: <span className="font-mono text-cyan-400">|Φ⁺⟩ = (|00⟩ + |11⟩)/√2</span>
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed mb-4">
              Construct the premier entangled quantum pair on a 2-qubit register. Put qubit 0 into equal superposition using a Hadamard gate, then bind qubit 1 with a CNOT gate. Run live Qiskit Aer simulations and view the collapsed probability wavefunction on the CRT Oscilloscope!
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => onSelectMission(CURRICULUM.challenge)}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-bold rounded-xl shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-2 tracking-wider uppercase"
              >
                <Cpu className="w-4 h-4" />
                <span>LAUNCH QUANTUM WORKBENCH</span>
              </button>
              <button
                onClick={() => onSelectLevel(CURRICULUM.levels[0])}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-semibold rounded-xl border border-slate-600 transition-all flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Superposition Lesson & Quiz</span>
              </button>
            </div>
          </div>

          {/* Quick preview card of the formula */}
          <div className="bg-dot-paper rounded-xl p-4 border-2 border-amber-300 shadow-paper text-slate-800 w-full md:w-72 rotate-2">
            <Pushpin color="gold" className="absolute -top-2 right-4" />
            <div className="flex items-center justify-between border-b border-amber-200 pb-1.5 mb-2">
              <div className="text-[10px] font-mono text-amber-800 font-bold uppercase tracking-wider">
                PHYSICS DOSSIER
              </div>
              <NovaMascot size="xs" state="idle" />
            </div>
            <div className="font-mono text-sm font-bold text-slate-900 border-b border-amber-200 pb-2 mb-2">
              H(q0) ➔ CNOT(q0, q1)
            </div>
            <p className="text-xs text-slate-600 font-hand text-base">
              "When measured, q0 and q1 collapse to identical values: 00 or 11 with exact 50% odds each!"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
