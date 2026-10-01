import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Sparkles, RefreshCw, ChevronRight } from 'lucide-react';
import Stamp from '../../components/Stamp';

/**
 * VerificationModal Component
 * Two-stage verification sequence with genuine quantum statevector simulation results.
 */
export default function VerificationModal({
  isOpen = false,
  target,
  validationResult, // { correct, fidelity, playerState, probabilities, message, threshold }
  onProceed,
  onTryAgain,
}) {
  const [stage, setStage] = useState('verifying'); // 'verifying' -> 'simulating' -> 'result'

  useEffect(() => {
    if (!isOpen) {
      setStage('verifying');
      return;
    }

    setStage('verifying');
    const t1 = setTimeout(() => {
      setStage('simulating');
    }, 700);

    const t2 = setTimeout(() => {
      setStage('result');
    }, 1500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isCorrect = validationResult?.correct;
  const fidelity = validationResult?.fidelity || 0;
  const fidelityPct = (fidelity * 100).toFixed(1);
  const thresholdPct = ((validationResult?.threshold || 0.98) * 100).toFixed(0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md select-none animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#faf7ed] text-slate-900 rounded-3xl p-6 sm:p-8 border-3 border-amber-900/30 shadow-2xl overflow-hidden space-y-6 animate-panel-pop">
        {/* Paper texture overlay */}
        <div className="absolute inset-0 paper-grain pointer-events-none opacity-40 rounded-3xl" />

        {/* Stage 1: VERIFYING CIRCUIT */}
        {stage === 'verifying' && (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
            <h3 className="font-mono text-xl font-black text-slate-900 tracking-wider uppercase">
              VERIFYING CIRCUIT...
            </h3>
            <p className="font-mono text-xs text-amber-800">
              Tracing quantum gate operations across wires
            </p>
          </div>
        )}

        {/* Stage 2: SIMULATING STATEVECTOR */}
        {stage === 'simulating' && (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full border-4 border-[#0d9488] border-t-transparent animate-spin" />
            <h3 className="font-mono text-xl font-black text-[#0d9488] tracking-wider uppercase">
              SIMULATING STATEVECTOR...
            </h3>
            <p className="font-mono text-xs text-slate-600">
              Evaluating complex state amplitudes & inner product fidelity
            </p>
          </div>
        )}

        {/* Stage 3: REAL RESULTS COMPARISON */}
        {stage === 'result' && (
          <div className="relative z-10 space-y-5">
            {/* Stamp Banner */}
            <div className="flex justify-center -mt-2">
              <Stamp
                text={isCorrect ? '✓ CIRCUIT VERIFIED' : 'CIRCUIT NOT YET MATCHED'}
                color={isCorrect ? 'green' : 'red'}
                rotation={isCorrect ? '-rotate-2' : 'rotate-1'}
                animate
              />
            </div>

            {/* Target vs Result Comparison */}
            <div className="bg-[#ede5ce] rounded-xl p-4 border border-amber-900/20 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] font-black text-amber-900/70 uppercase">TARGET</span>
                  <div className="font-mono text-xs font-bold text-slate-900">{target?.notation}</div>
                </div>
                <div className="text-right">
                  <span className="font-mono text-[10px] font-black text-amber-900/70 uppercase">REQUIRED</span>
                  <div className="font-mono text-xs font-bold text-emerald-800">≥ {thresholdPct}% FIDELITY</div>
                </div>
              </div>

              {/* Fidelity Gauge */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-mono text-xs font-black text-slate-800 uppercase">MEASURED FIDELITY</span>
                  <span className={`font-mono text-lg font-black ${isCorrect ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {fidelityPct}%
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-300/80 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isCorrect ? 'bg-emerald-600 shadow-[0_0_8px_#059669]' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(8, fidelity * 100))}%` }}
                  />
                </div>
              </div>

              <div className="font-mono text-xs text-slate-700 pt-1">
                {validationResult?.message}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              {!isCorrect && (
                <button
                  type="button"
                  onClick={onTryAgain}
                  className="px-5 py-2.5 rounded-xl font-mono text-xs font-black uppercase tracking-wider bg-[#ede6d4] hover:bg-[#e2d8be] text-slate-900 border border-amber-900/30 flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> TRY AGAIN
                </button>
              )}

              <button
                type="button"
                onClick={onProceed}
                className={`px-7 py-3 rounded-xl font-mono text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg active:scale-95 transition-all ${
                  isCorrect
                    ? 'bg-[#047857] hover:bg-[#065f46] text-white shadow-emerald-950/40'
                    : 'bg-[#b91c1c] hover:bg-[#991b1b] text-white'
                }`}
              >
                <span>{isCorrect ? 'ROUND WON — CONTINUE' : 'ACCEPT ROUND OUTCOME'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
