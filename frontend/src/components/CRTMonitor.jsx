import React from 'react';
import Tape from './Tape';

/**
 * CRTMonitor — Oscilloscope artifact in the results row.
 * Faithfully matches the retro CRT display from the reference illustration:
 * - Taped casing with corner screws
 * - CRT screen with green phosphor wave trace and measurement bars
 * - Status indicators for measurement collapse and entanglement
 */
export default function CRTMonitor({
  probabilities = { '00': 1.0, '01': 0.0, '10': 0.0, '11': 0.0 },
  counts = { '00': 1000, '01': 0, '10': 0, '11': 0 },
  passed = false,
  isRunning = false,
  statusText = "READY // AWAITING CIRCUIT TRIGGER",
}) {
  const states = ['00', '01', '10', '11'];

  return (
    <div className="relative rounded-xl bg-[#1e293b] p-3 shadow-md border-2 border-slate-700 text-slate-100 flex flex-col justify-between">
      {/* Tape on top */}
      <Tape position="top" angle="rotate-1" color="#bae6fd" className="-top-2 left-1/3 w-16" />

      {/* 4 Corner Screws */}
      <div className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-slate-500 border border-slate-600" />
      <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-slate-500 border border-slate-600" />
      <div className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-slate-500 border border-slate-600" />
      <div className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-slate-500 border border-slate-600" />

      {/* Header Bar */}
      <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-700/80">
        <h4 className="font-hand text-sm sm:text-base font-extrabold tracking-wider text-slate-200 uppercase">
          OSCILLOSCOPE
        </h4>
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`} />
          <span className="font-mono text-[9px] text-emerald-400 font-bold uppercase">
            {isRunning ? 'CALCULATING' : 'CRT-9000'}
          </span>
        </div>
      </div>

      {/* CRT Screen */}
      <div className="relative overflow-hidden rounded-lg bg-[#031508] border border-[#166534] p-2.5 shadow-inner crt-scanlines my-auto">
        {/* CRT Glass Reflection Glare */}
        <div className="absolute top-0 right-0 w-28 h-20 bg-gradient-to-bl from-white/10 to-transparent rounded-bl-full pointer-events-none" />

        {/* Screen Status Header */}
        <div className="flex justify-between items-center text-[8.5px] font-mono text-emerald-400/90 mb-1 border-b border-emerald-950 pb-0.5 truncate">
          <span className="font-semibold truncate">{statusText}</span>
          <span className="text-emerald-600 flex-shrink-0 ml-2">1000 SHOTS</span>
        </div>

        {/* Oscilloscope Waveform Display */}
        <div className="relative h-12 w-full flex items-center justify-center overflow-hidden border-b border-emerald-950 pb-1 mb-1.5">
          {/* Subtle grid lines */}
          <div className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'linear-gradient(to right, rgba(34, 197, 94, 0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 197, 94, 0.4) 1px, transparent 1px)',
              backgroundSize: '12px 12px',
            }}
          />

          {/* Green Phosphor Sine Wave */}
          <svg className="w-full h-10 text-emerald-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.8)]" viewBox="0 0 200 40" preserveAspectRatio="none">
            <path
              d={
                isRunning
                  ? "M 0 20 Q 25 2, 50 20 T 100 20 T 150 20 T 200 20"
                  : passed
                  ? "M 0 20 Q 20 5, 40 20 T 80 20 T 120 20 T 160 20 T 200 20"
                  : "M 0 20 Q 25 35, 50 20 T 100 20 T 150 20 T 200 20"
              }
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={isRunning ? 'animate-pulse' : ''}
            />
          </svg>
        </div>

        {/* 4 Outcome Measurement Mini Bars */}
        <div className="grid grid-cols-4 gap-1.5 text-center">
          {states.map((state) => {
            const prob = probabilities[state] || 0;
            const pct = Math.round(prob * 100);
            const count = counts[state] || 0;
            const isSignificant = pct > 10;

            return (
              <div key={state} className="flex flex-col items-center">
                <div className="w-full h-7 bg-emerald-950/40 rounded border border-emerald-900/60 flex flex-col justify-end p-0.5 relative overflow-hidden">
                  <div
                    className={`w-full rounded-xs transition-all duration-500 ${
                      isSignificant
                        ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-[0_0_6px_rgba(74,222,128,0.8)]'
                        : 'bg-emerald-950'
                    }`}
                    style={{ height: `${Math.max(pct, 4)}%` }}
                  />
                </div>
                <span className={`font-mono text-[9px] mt-0.5 ${isSignificant ? 'text-emerald-300 font-bold' : 'text-emerald-800'}`}>
                  |{state}⟩
                </span>
                <span className={`font-mono text-[8px] ${isSignificant ? 'text-emerald-400' : 'text-emerald-900'}`}>
                  {pct}%
                </span>
                <span className="text-[7.5px] text-emerald-600/70 font-mono">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer labels */}
      <div className="mt-2 pt-1 border-t border-slate-700/80 flex items-center justify-between text-[9px] font-mono text-slate-400">
        <span>Measurement q[0]</span>
        <span>Measurement q[1]</span>
      </div>
    </div>
  );
}
