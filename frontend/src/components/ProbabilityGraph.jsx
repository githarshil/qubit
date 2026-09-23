import React, { useMemo } from 'react';
import Tape from './Tape';
import { computeIdealProbabilities } from '../utils/quantumState';

/**
 * ProbabilityGraph — Right artifact in the results row.
 * Faithfully matches the "PROBABILITY DISTRIBUTION" card from the reference illustration:
 * - Pinned graph card with paperclip on side
 * - Horizontal probability bars with clean percentages
 * - Handwritten note: "50% |00⟩ + 50% |11⟩ = Bell State!"
 * - Handwritten arrow: "Expected outcome: Bell state"
 */
export default function ProbabilityGraph({ circuit = [] }) {
  const states = ['00', '01', '10', '11'];

  const idealProbs = useMemo(() => {
    return computeIdealProbabilities(circuit);
  }, [circuit]);

  return (
    <div className="relative bg-[#fbf8ed] rounded-xl p-3 sm:p-3.5 border-2 border-amber-900/20 shadow-md text-slate-800 flex flex-col justify-between overflow-hidden">
      {/* Tape on top */}
      <Tape position="top" angle="rotate-2" color="#fef08a" className="-top-2 right-10 w-16" />

      {/* Paperclip on right side */}
      <div className="absolute top-4 right-1 z-20 pointer-events-none">
        <svg className="w-4 h-8 text-slate-400 rotate-12 drop-shadow-xs" viewBox="0 0 24 48" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M 6 16 L 6 36 C 6 42, 18 42, 18 36 L 18 10 C 18 4, 10 4, 10 10 L 10 32 C 10 35, 14 35, 14 32 L 14 16" strokeLinecap="round" />
        </svg>
      </div>

      {/* Title */}
      <div className="flex items-center justify-between border-b border-amber-900/10 pb-1.5 mb-2">
        <h4 className="font-hand text-sm sm:text-base font-extrabold tracking-wider text-slate-900 uppercase">
          PROBABILITY DISTRIBUTION
        </h4>
        <span className="font-mono text-[9px] text-amber-900/70 bg-amber-100/70 px-1.5 py-0.5 rounded border border-amber-300/40">
          |ψ|²
        </span>
      </div>

      {/* Horizontal Bar Chart (Matching Reference Image) */}
      <div className="space-y-1.5 my-auto pr-3">
        {states.map((state) => {
          const prob = idealProbs[state] || 0;
          const pct = Math.round(prob * 100);
          const isSignificant = pct > 0;

          return (
            <div key={state} className="flex items-center gap-2">
              <span className={`font-mono text-xs font-bold w-7 text-right ${isSignificant ? 'text-slate-900' : 'text-slate-400'}`}>
                |{state}⟩
              </span>

              {/* Bar Track */}
              <div className="flex-1 h-4.5 bg-amber-50 rounded border border-slate-700/60 overflow-hidden relative">
                <div
                  className="h-full bg-slate-800 transition-all duration-500 rounded-xs"
                  style={{
                    width: `${pct}%`,
                  }}
                />
              </div>

              <span className={`font-mono text-xs font-bold w-9 text-right ${isSignificant ? 'text-slate-900' : 'text-slate-400'}`}>
                {pct}%
              </span>
            </div>
          );
        })}
      </div>

      {/* Handwritten Callout Note (Matching Reference Image) */}
      <div className="mt-2 pt-1.5 border-t border-amber-900/10 flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-hand text-xs font-bold text-slate-800">
          <svg className="w-4 h-4 text-amber-700 -rotate-12 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 16 C 10 10, 14 6, 20 4 M 14 4 L 20 4 L 20 10" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-amber-950">
            Expected outcome: <span className="underline decoration-amber-600 font-extrabold">Bell State!</span>
          </span>
        </div>
        <div className="text-[9px] font-mono text-slate-500 font-bold bg-amber-100/60 px-1.5 py-0.5 rounded border border-amber-300/40">
          |ψ|² IDEAL
        </div>
      </div>
    </div>
  );
}
