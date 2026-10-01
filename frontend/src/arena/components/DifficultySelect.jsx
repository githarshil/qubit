import React from 'react';
import { ArrowLeft, ChevronRight, Sparkles, Brain, Cpu, Zap } from 'lucide-react';
import { AI_PROFILES } from '../services/aiService';

/**
 * DifficultySelect Component
 * Allows user to pick an AI opponent profile before the VS intro match.
 */
export default function DifficultySelect({
  onSelectDifficulty,
  onBack,
}) {
  const tiers = [
    {
      key: 'apprentice',
      profile: AI_PROFILES.apprentice,
      icon: '🌱',
      badge: 'BEGINNER FRIENDLY',
      badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    },
    {
      key: 'researcher',
      profile: AI_PROFILES.researcher,
      icon: '⚗️',
      badge: 'BALANCED DUELIST',
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    },
    {
      key: 'master',
      profile: AI_PROFILES.master,
      icon: '⚡',
      badge: 'EXPERT GRANDMASTER',
      badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    },
  ];

  return (
    <div className="relative w-full flex-1 flex flex-col items-center justify-center px-4 py-8 select-none">
      <button
        type="button"
        onClick={onBack}
        className="absolute top-4 left-4 z-20 btn-ghost-tactile px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 bg-[#072d27]/80 hover:bg-[#0c443b] border border-[#52ddc0]/30 text-slate-200 transition-all cursor-pointer shadow-md"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back
      </button>

      <div className="relative z-10 max-w-xl w-full text-center space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-[#063d35] text-[#52ddc0] px-3.5 py-1 rounded-full font-mono text-xs font-bold uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5" /> NEURAL OPPONENT CALIBRATION
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-100 tracking-tight">
            Select Quantum AI Opponent
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100/80 font-sans max-w-md mx-auto">
            Each AI rival possesses distinct solving speeds, gate heuristics, and error rates.
          </p>
        </div>

        {/* Tier Cards */}
        <div className="space-y-3 pt-2">
          {tiers.map(({ key, profile, icon, badge, badgeClass }) => (
            <button
              key={key}
              type="button"
              onClick={() => onSelectDifficulty(key)}
              className="group relative w-full bg-[#faf7ed] text-slate-900 p-4 sm:p-5 rounded-2xl border-2 border-amber-900/20 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-200 cursor-pointer text-left flex items-center gap-4 overflow-hidden"
            >
              <div className="text-3xl sm:text-4xl flex-shrink-0 p-2 rounded-xl bg-amber-100/50">
                {icon}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-sans font-black text-lg text-slate-900">
                    {profile.name}
                  </h3>
                  <span className={`font-mono text-[9px] font-black px-2 py-0.5 rounded-full border ${badgeClass}`}>
                    {badge}
                  </span>
                </div>
                <div className="font-mono text-[11px] font-bold text-purple-700 tracking-wider uppercase mb-1">
                  {profile.title}
                </div>
                <p className="text-xs text-slate-600 font-sans line-clamp-2">
                  {profile.description}
                </p>
              </div>

              <div className="w-8 h-8 rounded-full bg-purple-700 text-white flex items-center justify-center group-hover:translate-x-1 transition-transform flex-shrink-0 shadow-md">
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
