import React, { useState } from 'react';
import { RotateCcw, Undo2, Redo2, Play, Sparkles } from 'lucide-react';
import GatePalette, { ARENA_GATES } from './GatePalette';

/**
 * CircuitWorkbench Component
 * The main interactive quantum circuit editor in the arena.
 * Matches the Circuit Workbench card in the mockup!
 */
export default function CircuitWorkbench({
  circuit = [],
  onToggleGate,
  onClear,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
  onSubmit,
  isSubmitting = false,
  recentPulse = null,
}) {
  const [selectedGateType, setSelectedGateType] = useState('H');

  const steps = [0, 1, 2, 3, 4, 5]; // S1 to S6
  const qubits = [0, 1, 2];          // q[0], q[1], q[2]

  const getGateDef = (type) => ARENA_GATES.find(g => g.type === type) || ARENA_GATES[0];

  return (
    <div className="bg-[#faf7ed] text-slate-900 rounded-2xl p-4 sm:p-5 border-2 border-amber-900/20 shadow-xl relative select-none">
      {/* Paper grain */}
      <div className="absolute inset-0 paper-grain pointer-events-none opacity-40 rounded-2xl" />

      <div className="relative z-10 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-amber-600 font-bold text-base">⚡</span>
            <h2 className="font-mono text-sm sm:text-base font-black tracking-wider uppercase text-slate-900">
              CIRCUIT WORKBENCH
            </h2>
          </div>
          <span className="font-mono text-[10px] text-amber-900/60 font-bold">
            CLICK GATE TO PLACE / CLICK TO REMOVE
          </span>
        </div>

        {/* Gate Selection Palette */}
        <GatePalette
          selectedGateType={selectedGateType}
          onSelectGate={setSelectedGateType}
          disabled={isSubmitting}
        />

        {/* Wire Canvas (Recessed cream container with graph background) */}
        <div className="bg-[#f5eedc] rounded-xl p-3 sm:p-4 border border-amber-900/20 shadow-inner relative overflow-x-auto">
          {/* Subtle grid pattern */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20 rounded-xl"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(180,83,9,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(180,83,9,0.15) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          {/* Step Columns Header */}
          <div className="grid grid-cols-[60px_repeat(6,1fr)] gap-2 pb-2 border-b border-amber-900/15 font-mono text-[10px] font-bold text-amber-900/60 text-center min-w-[500px]">
            <span className="text-left pl-1">WIRE</span>
            {steps.map(s => (
              <span key={s}>S{s + 1}</span>
            ))}
          </div>

          {/* Qubit Wires */}
          <div className="space-y-6 py-4 relative min-w-[500px]">
            {qubits.map((qubitIdx) => {
              const isPulsingWire = recentPulse && recentPulse.qubitIdx === qubitIdx && (Date.now() - recentPulse.timestamp < 600);

              return (
                <div key={qubitIdx} className="grid grid-cols-[60px_repeat(6,1fr)] gap-2 items-center relative">
                  {/* Wire Label */}
                  <div className="flex items-center gap-1 z-10 pl-1">
                    <span className="font-mono text-xs font-bold text-slate-900">q[{qubitIdx}]</span>
                    <span className="font-mono text-[10px] text-slate-500">|0⟩</span>
                  </div>

                  {/* Horizontal Wire Line */}
                  <div className="absolute left-[64px] right-2 h-[2px] bg-slate-800 pointer-events-none z-0">
                    {/* Quantum Pulse Traveling Wave */}
                    {isPulsingWire && (
                      <div
                        className="absolute top-0 bottom-0 w-16 bg-gradient-to-r from-transparent via-[#52ddc0] to-transparent animate-pulse"
                        style={{ left: `${(recentPulse.stepIdx / 6) * 100}%` }}
                      />
                    )}
                  </div>

                  {/* Step Slots */}
                  {steps.map((stepIdx) => {
                    const singleGate = circuit.find(
                      g => g.step === stepIdx && g.target === qubitIdx && g.type !== 'CNOT' && g.type !== 'SWAP'
                    );
                    const cnotGate = circuit.find(g => g.step === stepIdx && g.type === 'CNOT');
                    const swapGate = circuit.find(g => g.step === stepIdx && g.type === 'SWAP');

                    const isCnotControl = cnotGate && cnotGate.control === qubitIdx;
                    const isCnotTarget = cnotGate && cnotGate.target === qubitIdx;
                    const isSwapNode = swapGate && (swapGate.control === qubitIdx || swapGate.target === qubitIdx);

                    const gateDef = singleGate ? getGateDef(singleGate.type) : null;
                    const isJustPlaced = recentPulse && recentPulse.stepIdx === stepIdx && recentPulse.qubitIdx === qubitIdx;

                    return (
                      <div key={stepIdx} className="relative flex items-center justify-center min-h-[46px] z-10">
                        {/* CNOT Vertical Connection Line */}
                        {cnotGate && qubitIdx === Math.min(cnotGate.control, cnotGate.target) && (
                          <div
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[2.5px] bg-[#b45309] pointer-events-none z-0"
                            style={{
                              height: `${Math.abs(cnotGate.control - cnotGate.target) * 58}px`,
                            }}
                          />
                        )}

                        {/* SWAP Vertical Connection Line */}
                        {swapGate && qubitIdx === Math.min(swapGate.control, swapGate.target) && (
                          <div
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[2.5px] bg-[#0f766e] pointer-events-none z-0"
                            style={{
                              height: `${Math.abs(swapGate.control - swapGate.target) * 58}px`,
                            }}
                          />
                        )}

                        {/* Slot Button / Gate Display */}
                        <button
                          type="button"
                          onClick={() => onToggleGate(qubitIdx, stepIdx, selectedGateType)}
                          disabled={isSubmitting}
                          title={singleGate ? `Remove ${singleGate.type}` : `Place ${selectedGateType}`}
                          className={`flex items-center justify-center transition-all duration-150 relative cursor-pointer ${
                            singleGate
                              ? 'w-10 h-10 rounded-xl shadow-md font-mono font-black text-xs hover:scale-105 active:scale-95 text-white'
                              : isCnotControl
                              ? 'w-5 h-5 rounded-full bg-[#d97706] shadow-md border-2 border-white'
                              : isCnotTarget
                              ? 'w-9 h-9 rounded-full bg-[#d97706] text-white font-black text-base shadow-md border-2 border-[#b45309] flex items-center justify-center'
                              : isSwapNode
                              ? 'w-8 h-8 rounded-lg bg-[#0d9488] text-white font-black text-xs shadow-md border border-[#0f766e] flex items-center justify-center'
                              : 'w-9 h-9 rounded-xl border-2 border-dashed border-amber-900/25 bg-[#faf7ed]/60 hover:bg-amber-100 hover:border-amber-600 hover:scale-105 active:scale-95'
                          } ${isJustPlaced ? 'scale-110 ring-2 ring-emerald-400' : ''}`}
                          style={
                            singleGate && gateDef
                              ? {
                                  backgroundColor: gateDef.bg,
                                  borderColor: gateDef.border,
                                  borderWidth: '1.5px',
                                }
                              : {}
                          }
                        >
                          {singleGate && (gateDef?.label || singleGate.type)}
                          {isCnotControl && <span className="w-2 h-2 rounded-full bg-white" />}
                          {isCnotTarget && <span>⊕</span>}
                          {isSwapNode && <span>×</span>}
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Toolbar & Submit Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          {/* History Controls */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClear}
              disabled={isSubmitting || circuit.length === 0}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#ede6d4] hover:bg-[#e2d8be] text-slate-800 border border-amber-900/20 shadow-xs flex items-center gap-1.5 disabled:opacity-40 cursor-pointer active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
            <button
              type="button"
              onClick={onUndo}
              disabled={isSubmitting || !canUndo}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#ede6d4] hover:bg-[#e2d8be] text-slate-800 border border-amber-900/20 shadow-xs flex items-center gap-1.5 disabled:opacity-40 cursor-pointer active:scale-95"
            >
              <Undo2 className="w-3.5 h-3.5" /> Undo
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={isSubmitting || !canRedo}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#ede6d4] hover:bg-[#e2d8be] text-slate-800 border border-amber-900/20 shadow-xs flex items-center gap-1.5 disabled:opacity-40 cursor-pointer active:scale-95"
            >
              <Redo2 className="w-3.5 h-3.5" /> Redo
            </button>
          </div>

          {/* Big Emerald SUBMIT CIRCUIT Button (Matching Mockup) */}
          <button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting || circuit.length === 0}
            className={`w-full sm:w-auto px-8 py-3 rounded-xl font-mono font-black text-sm tracking-wider uppercase flex items-center justify-center gap-2.5 transition-all duration-200 shadow-xl cursor-pointer ${
              isSubmitting
                ? 'bg-emerald-800 text-emerald-200 animate-pulse cursor-wait'
                : circuit.length === 0
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed border border-slate-400/40'
                : 'bg-[#006b5b] hover:bg-[#00826f] text-white hover:-translate-y-0.5 active:translate-y-0.5 shadow-emerald-950/40 border border-emerald-400/30'
            }`}
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>VERIFYING CIRCUIT...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>SUBMIT CIRCUIT</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
