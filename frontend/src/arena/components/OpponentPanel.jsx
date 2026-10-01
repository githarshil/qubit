import React from 'react';
import { Bot, Users, CheckCircle2, Circle } from 'lucide-react';
import { AI_STEPS } from '../services/aiService';

/**
 * OpponentPanel Component
 * Displays live AI progress, solving checklist, and opponent avatar.
 * Matches the exact right sidebar top card from the mockup!
 */
export default function OpponentPanel({
  gameMode = 'pvai',
  opponentProfile = { name: 'Qubit Apprentice', title: 'QUANTUM APPRENTICE' },
  aiStatus = 'building', // 'analyzing' | 'planning' | 'building' | 'simulating' | 'submitted' | 'solved' | 'failed'
  aiProgress = 45,
  currentStepIndex = 1,
}) {
  const isAI = gameMode === 'pvai';

  const statusConfig = {
    analyzing: { label: 'AI ANALYZING...', color: 'text-amber-300', dot: 'bg-amber-400' },
    planning: { label: 'AI PLANNING...', color: 'text-sky-300', dot: 'bg-sky-400' },
    building: { label: 'AI BUILDING...', color: 'text-[#56ddbd]', dot: 'bg-[#56ddbd]' },
    simulating: { label: 'AI SIMULATING...', color: 'text-purple-300', dot: 'bg-purple-400' },
    submitted: { label: 'AI SUBMITTED!', color: 'text-pink-300', dot: 'bg-pink-400' },
    solved: { label: 'AI SOLVED!', color: 'text-green-400', dot: 'bg-green-400' },
    failed: { label: 'AI ERROR!', color: 'text-rose-400', dot: 'bg-rose-400' },
    idle: { label: 'WAITING...', color: 'text-slate-400', dot: 'bg-slate-400' },
  }[aiStatus] || { label: 'AI ACTIVE...', color: 'text-[#56ddbd]', dot: 'bg-[#56ddbd]' };

  return (
    <div className="bg-[#062c25]/95 border border-[#52ddc0]/30 rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-md select-none space-y-4">
      {/* Header Tag */}
      <div className="flex items-center gap-2">
        {isAI ? (
          <Bot className="w-4 h-4 text-[#ff7da5]" />
        ) : (
          <Users className="w-4 h-4 text-[#ff7da5]" />
        )}
        <span className="font-mono text-xs font-black tracking-widest text-[#ff7da5] uppercase">
          {isAI ? 'AI OPPONENT' : 'OPPONENT'}
        </span>
      </div>

      {/* Opponent Profile Info */}
      <div className="flex items-center gap-3">
        {/* Avatar with SVG */}
        <div className="w-14 h-16 rounded-xl bg-[#1e1338]/80 border border-purple-500/30 flex items-center justify-center p-1 relative flex-shrink-0 shadow-md">
          <img
            src="/arena/quantum-ai-rival.svg"
            alt={opponentProfile.name}
            className="w-full h-full object-contain filter drop-shadow animate-pulse"
            draggable={false}
          />
        </div>

        <div>
          <h3 className="font-sans font-black text-base sm:text-lg text-slate-100 leading-tight">
            {opponentProfile.name || 'Qubit Apprentice'}
          </h3>
          <span className="font-mono text-[10px] sm:text-[11px] font-bold text-slate-400 tracking-wider uppercase">
            {opponentProfile.title || 'QUANTUM APPRENTICE'}
          </span>
        </div>
      </div>

      {/* AI Live Status & Progress Bar (Matching Mockup) */}
      {isAI && (
        <div className="space-y-3 pt-1">
          {/* Status Label with Pulsing Dot */}
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${statusConfig.dot} animate-ping`} />
            <span className={`font-mono text-xs font-black tracking-wider uppercase ${statusConfig.color}`}>
              {statusConfig.label}
            </span>
          </div>

          {/* Coral/Pink Progress Bar */}
          <div className="h-2 rounded-full bg-[#021d19] overflow-hidden border border-[#ff7da5]/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-600 to-[#ff7da5] transition-all duration-300 ease-out shadow-[0_0_8px_#ff7da5]"
              style={{ width: `${aiProgress}%` }}
            />
          </div>

          {/* Step-by-Step Checklist (Matching Mockup) */}
          <div className="space-y-1.5 pt-2">
            {AI_STEPS.map((s, idx) => {
              const isCompleted = currentStepIndex > idx || aiStatus === 'submitted' || aiStatus === 'solved';
              const isCurrent = currentStepIndex === idx && aiStatus !== 'submitted' && aiStatus !== 'solved';

              return (
                <div
                  key={s.id}
                  className={`flex items-center gap-2 text-xs font-mono transition-colors ${
                    isCompleted
                      ? 'text-emerald-300 font-bold'
                      : isCurrent
                      ? 'text-amber-300 font-bold animate-pulse'
                      : 'text-slate-500'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  ) : (
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ml-1 ${
                        isCurrent ? 'bg-amber-400' : 'bg-slate-600'
                      }`}
                    />
                  )}
                  <span>{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
