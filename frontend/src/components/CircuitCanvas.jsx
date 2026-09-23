import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Undo2, Redo2, Sparkles } from 'lucide-react';

/**
 * Gate definitions with respective quantum symbols, scrapbook-friendly muted colors,
 * labels, and tactile raised-card appearance.
 */
export const GATE_DEFS = {
  H: { type: 'H', symbol: 'H', label: 'Hadamard', bg: '#8b5cf6', border: '#7c3aed', text: '#ffffff', shadow: 'rgba(139, 92, 246, 0.35)' },
  CNOT: { type: 'CNOT', symbol: '●—⊕', label: 'CNOT', bg: '#d97706', border: '#b45309', text: '#ffffff', shadow: 'rgba(217, 119, 6, 0.35)', isTwoQubit: true },
  X: { type: 'X', symbol: 'X', label: 'Pauli-X', bg: '#0284c7', border: '#0369a1', text: '#ffffff', shadow: 'rgba(2, 132, 199, 0.35)' },
  SWAP: { type: 'SWAP', symbol: '×—×', label: 'SWAP', bg: '#0891b2', border: '#0e7490', text: '#ffffff', shadow: 'rgba(8, 145, 178, 0.35)', isTwoQubit: true },
  Y: { type: 'Y', symbol: 'Y', label: 'Pauli-Y', bg: '#16a34a', border: '#15803d', text: '#ffffff', shadow: 'rgba(22, 163, 74, 0.35)' },
  RX: { type: 'RX', symbol: 'Rx(θ)', label: 'RX(θ)', bg: '#7c3aed', border: '#6d28d9', text: '#ffffff', shadow: 'rgba(124, 58, 237, 0.35)' },
  Z: { type: 'Z', symbol: 'Z', label: 'Pauli-Z', bg: '#ea580c', border: '#c2410c', text: '#ffffff', shadow: 'rgba(234, 88, 12, 0.35)' },
  RY: { type: 'RY', symbol: 'Ry(θ)', label: 'RY(θ)', bg: '#2563eb', border: '#1d4ed8', text: '#ffffff', shadow: 'rgba(37, 99, 235, 0.35)' },
  S: { type: 'S', symbol: 'S', label: 'Phase S', bg: '#dc2626', border: '#b91c1c', text: '#ffffff', shadow: 'rgba(220, 38, 38, 0.35)' },
  RZ: { type: 'RZ', symbol: 'Rz(θ)', label: 'RZ(θ)', bg: '#059669', border: '#047857', text: '#ffffff', shadow: 'rgba(5, 150, 105, 0.35)' },
  T: { type: 'T', symbol: 'T', label: 'T Gate', bg: '#db2777', border: '#be185d', text: '#ffffff', shadow: 'rgba(219, 39, 119, 0.35)' },
  MEASURE: { type: 'MEASURE', symbol: 'M', label: 'Measure', bg: '#475569', border: '#334155', text: '#ffffff', shadow: 'rgba(71, 85, 105, 0.35)' },
};

const GATE_LIST = [
  GATE_DEFS.H, GATE_DEFS.CNOT,
  GATE_DEFS.X, GATE_DEFS.SWAP,
  GATE_DEFS.Y, GATE_DEFS.RX,
  GATE_DEFS.Z, GATE_DEFS.RY,
  GATE_DEFS.S, GATE_DEFS.RZ,
  GATE_DEFS.T, GATE_DEFS.MEASURE,
];

/**
 * CircuitCanvas — Left page of the Quantum Laboratory Notebook.
 * - Expanded 2-column Quantum Gate Toolbox with 12 distinct gates & quantum symbols
 * - Graph-paper wire grid with STEP 1, STEP 2, STEP 3, STEP 4
 * - Placed gates retain their corresponding distinctive gate color
 * - Clean vertical spacing and clear breathing room
 */
export default function CircuitCanvas({
  onRunSimulation,
  isRunning = false,
  circuit = [],
  setCircuit,
}) {
  const [selectedGateType, setSelectedGateType] = useState('H');

  // Undo / Redo history stacks
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const isInternalUpdate = useRef(false);

  useEffect(() => {
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false;
    }
  }, [circuit]);

  const updateCircuitWithHistory = (newCircuit) => {
    setHistory(prev => [...prev.slice(-20), circuit]);
    setRedoStack([]);
    isInternalUpdate.current = true;
    setCircuit(newCircuit);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory(prev => prev.slice(0, -1));
    setRedoStack(prev => [circuit, ...prev]);
    isInternalUpdate.current = true;
    setCircuit(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setRedoStack(prev => prev.slice(1));
    setHistory(prev => [...prev, circuit]);
    isInternalUpdate.current = true;
    setCircuit(next);
  };

  const steps = [0, 1, 2, 3];
  const qubits = [0, 1];

  // Helper to add or toggle gate at qubit & step
  const handleCellClick = (qubitIdx, stepIdx) => {
    const existingIndex = circuit.findIndex(g => {
      if (g.step === stepIdx) {
        if (g.type === 'CNOT' || g.type === 'SWAP') {
          return g.control === qubitIdx || g.target === qubitIdx;
        }
        return g.target === qubitIdx;
      }
      return false;
    });

    if (existingIndex >= 0) {
      const updated = [...circuit];
      updated.splice(existingIndex, 1);
      updateCircuitWithHistory(updated);
      return;
    }

    if (selectedGateType === 'CNOT') {
      const control = qubitIdx;
      const target = qubitIdx === 0 ? 1 : 0;
      updateCircuitWithHistory([...circuit, { type: 'CNOT', control, target, step: stepIdx }]);
    } else if (selectedGateType === 'SWAP') {
      updateCircuitWithHistory([...circuit, { type: 'SWAP', control: 0, target: 1, step: stepIdx }]);
    } else {
      updateCircuitWithHistory([...circuit, { type: selectedGateType, target: qubitIdx, step: stepIdx }]);
    }
  };

  const clearCircuit = () => {
    if (circuit.length === 0) return;
    updateCircuitWithHistory([]);
  };

  const loadBellPreset = () => {
    updateCircuitWithHistory([
      { type: 'H', target: 0, step: 0 },
      { type: 'CNOT', control: 0, target: 1, step: 1 }
    ]);
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between select-none">
      {/* Page Header */}
      <div className="border-b border-amber-900/15 pb-2 mb-2.5 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-amber-600 font-bold text-base sm:text-lg">⚡</span>
          <h3 className="font-hand text-lg sm:text-xl font-extrabold tracking-wider text-slate-900 uppercase">
            QUANTUM CIRCUIT WORKBENCH
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] sm:text-[11px] font-bold text-amber-900/80 bg-amber-100/80 px-2 py-0.5 rounded border border-amber-300/60 shadow-xs">
            2 QUBITS // STATE |00⟩
          </span>
        </div>
      </div>

      {/* Main Grid Area: 2-Column Gate Palette (Left) + Wire Grid (Right) */}
      <div className="flex flex-col sm:flex-row items-stretch gap-3 sm:gap-4 my-auto">
        {/* Compact Two-Column Gate Toolbox */}
        <div className="w-full sm:w-[150px] flex-shrink-0 bg-[#f7f1e1]/70 p-2 rounded-xl border border-amber-900/20 shadow-xs">
          <div className="text-[10px] font-mono font-bold text-amber-950 uppercase tracking-wider mb-1.5 px-0.5 flex items-center justify-between">
            <span>GATE TOOLBOX</span>
            <span className="text-[8px] text-amber-800/60">12 GATES</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {GATE_LIST.map((g) => {
              const isSelected = selectedGateType === g.type;
              return (
                <button
                  key={g.type}
                  type="button"
                  onClick={() => {
                    setSelectedGateType(g.type);
                    if (typeof window !== 'undefined') {
                      window.dispatchEvent(new CustomEvent('qq:gate-selected', {
                        detail: { gateType: g.type, label: g.label, symbol: g.symbol }
                      }));
                    }
                  }}
                  className={`relative p-1.5 rounded-lg transition-all duration-150 flex flex-col items-center justify-center text-center shadow-xs cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'ring-2 ring-amber-600 ring-offset-1 ring-offset-[#faf7ed] scale-[1.03] z-10'
                      : 'hover:brightness-105 hover:shadow-sm opacity-90 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: g.bg,
                    borderColor: g.border,
                    borderWidth: '1.5px',
                    boxShadow: isSelected
                      ? `0 3px 8px ${g.shadow}, inset 0 1px 0 rgba(255,255,255,0.4)`
                      : '0 1px 3px rgba(0,0,0,0.12)',
                  }}
                  title={`${g.label} — ${g.symbol}`}
                >
                  <span
                    className="font-mono font-black text-xs leading-none"
                    style={{ color: g.text }}
                  >
                    {g.symbol}
                  </span>
                  <span
                    className="text-[8.5px] font-hand font-bold tracking-tight mt-0.5 truncate max-w-full leading-tight"
                    style={{ color: g.text, opacity: 0.95 }}
                  >
                    {g.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Wire Grid Canvas */}
        <div className="flex-1 w-full bg-[#fcf9f2] rounded-xl p-3 sm:p-4 border border-amber-900/20 relative shadow-inner overflow-x-auto min-h-[220px] flex flex-col justify-between">
          {/* Grid Background Lines (subtle graph paper) */}
          <div
            className="absolute inset-0 pointer-events-none opacity-40 rounded-xl"
            style={{
              backgroundImage: 'linear-gradient(to right, rgba(180, 83, 9, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(180, 83, 9, 0.08) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />

          {/* Step Headers: STEP 1, STEP 2, STEP 3, STEP 4 */}
          <div className="grid grid-cols-[68px_repeat(4,1fr)] gap-2 pb-1 border-b border-amber-900/10 text-center font-mono text-[9.5px] font-bold text-amber-900/60 z-10">
            <span className="text-left pl-1">WIRE</span>
            {steps.map(s => (
              <span key={s}>STEP {s + 1}</span>
            ))}
          </div>

          {/* Qubit Wires */}
          <div className="space-y-6 sm:space-y-8 my-auto relative py-2">
            {qubits.map((qubitIdx) => {
              return (
                <div key={qubitIdx} className="grid grid-cols-[68px_repeat(4,1fr)] gap-2 items-center min-w-[320px] relative">
                  {/* Qubit Register Tag */}
                  <div className="flex items-center gap-1 z-10">
                    <span className="font-hand text-sm font-bold text-slate-800">
                      q[{qubitIdx}]
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 font-semibold">|0⟩</span>
                    <span className="w-2 h-2 rounded-full border border-slate-700 bg-white inline-block -ml-0.5" />
                  </div>

                  {/* Horizontal Wire Line spanning across all 4 steps */}
                  <div className="absolute left-[68px] right-2 h-[2px] bg-slate-700 pointer-events-none z-0" />

                  {/* Slots across 4 steps */}
                  {steps.map((stepIdx) => {
                    const singleGate = circuit.find(g => g.step === stepIdx && g.target === qubitIdx && g.type !== 'CNOT' && g.type !== 'SWAP');
                    const cnotGate = circuit.find(g => g.step === stepIdx && g.type === 'CNOT');
                    const swapGate = circuit.find(g => g.step === stepIdx && g.type === 'SWAP');

                    const isCnotControl = cnotGate && cnotGate.control === qubitIdx;
                    const isCnotTarget = cnotGate && cnotGate.target === qubitIdx;
                    const isSwapNode = !!swapGate;

                    const gateDef = singleGate ? GATE_DEFS[singleGate.type] : null;

                    return (
                      <div key={stepIdx} className="relative flex items-center justify-center min-h-[46px] z-10">
                        {/* CNOT vertical connecting wire */}
                        {cnotGate && qubitIdx === 0 && (
                          <div
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[2px] bg-amber-700 pointer-events-none z-0"
                            style={{ height: '70px' }}
                          />
                        )}

                        {/* SWAP vertical connecting wire */}
                        {swapGate && qubitIdx === 0 && (
                          <div
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[2px] bg-cyan-700 pointer-events-none z-0"
                            style={{ height: '70px' }}
                          />
                        )}

                        <button
                          type="button"
                          onClick={() => handleCellClick(qubitIdx, stepIdx)}
                          title={
                            singleGate
                              ? `Remove ${singleGate.type} gate`
                              : isCnotControl || isCnotTarget
                              ? 'Remove CNOT gate'
                              : isSwapNode
                              ? 'Remove SWAP gate'
                              : `Place ${selectedGateType} gate at step ${stepIdx + 1}`
                          }
                          className={`rounded-lg flex items-center justify-center transition-all duration-150 relative cursor-pointer ${
                            singleGate
                              ? 'w-10 h-10 shadow-md border hover:scale-105 active:scale-95'
                              : isCnotControl
                              ? 'bg-amber-600 rounded-full w-4 h-4 shadow-sm hover:scale-125 border border-white'
                              : isCnotTarget
                              ? 'bg-amber-500 text-white rounded-full w-8 h-8 font-black text-base shadow-md border-2 border-amber-600 flex items-center justify-center hover:scale-110'
                              : isSwapNode
                              ? 'bg-cyan-600 text-white rounded-md w-7 h-7 font-black text-sm shadow-md border border-cyan-700 flex items-center justify-center hover:scale-110'
                              : 'w-8 h-8 rounded border border-dashed border-amber-900/30 bg-amber-50/50 hover:bg-amber-100 hover:border-amber-600 transition-colors'
                          }`}
                          style={
                            singleGate && gateDef
                              ? {
                                  backgroundColor: gateDef.bg,
                                  borderColor: gateDef.border,
                                  color: gateDef.text,
                                  boxShadow: `0 2px 6px ${gateDef.shadow}, inset 0 1px 0 rgba(255,255,255,0.3)`,
                                }
                              : {}
                          }
                        >
                          {singleGate && (
                            <span className="font-mono font-black text-xs leading-none">
                              {gateDef?.symbol || singleGate.type}
                            </span>
                          )}
                          {isCnotControl && null}
                          {isCnotTarget && (
                            <span className="leading-none text-white font-bold">⊕</span>
                          )}
                          {isSwapNode && (
                            <span className="leading-none text-white font-bold">×</span>
                          )}
                          {!singleGate && !isCnotControl && !isCnotTarget && !isSwapNode && (
                            <span className="text-[10px] text-amber-900/25 font-mono opacity-0 hover:opacity-100 font-bold">+</span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Handwritten Annotation at bottom of wire area */}
          <div className="pt-2 border-t border-amber-900/10 flex items-center justify-between text-[10px] font-hand text-slate-500">
            <span>q[0] Control wire ─── q[1] Target wire</span>
            <span className="font-mono text-[9px] text-amber-800/70">Click slot to attach or remove</span>
          </div>
        </div>
      </div>

      {/* Bottom Actions Row: Clear, Undo, Redo, Auto-Wire Bell State, RUN CIRCUIT */}
      <div className="mt-3 pt-2.5 border-t border-amber-900/15 flex flex-wrap items-center justify-between gap-2">
        {/* Left utility buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={clearCircuit}
            disabled={circuit.length === 0}
            className="px-2.5 py-1 rounded-md text-[11px] font-sans font-bold bg-[#ede6d4] hover:bg-[#e2d8be] disabled:opacity-40 disabled:hover:bg-[#ede6d4] text-slate-700 border border-amber-900/20 shadow-xs transition-all flex items-center gap-1 cursor-pointer"
            title="Clear all placed gates"
          >
            <RotateCcw className="w-3 h-3 text-slate-500" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="px-2.5 py-1 rounded-md text-[11px] font-sans font-bold bg-[#ede6d4] hover:bg-[#e2d8be] disabled:opacity-40 disabled:hover:bg-[#ede6d4] text-slate-700 border border-amber-900/20 shadow-xs transition-all flex items-center gap-1 cursor-pointer"
            title="Undo last action"
          >
            <Undo2 className="w-3 h-3 text-slate-500" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="px-2.5 py-1 rounded-md text-[11px] font-sans font-bold bg-[#ede6d4] hover:bg-[#e2d8be] disabled:opacity-40 disabled:hover:bg-[#ede6d4] text-slate-700 border border-amber-900/20 shadow-xs transition-all flex items-center gap-1 cursor-pointer"
            title="Redo action"
          >
            <Redo2 className="w-3 h-3 text-slate-500" />
            <span>Redo</span>
          </button>

          <button
            type="button"
            onClick={loadBellPreset}
            className="px-2.5 py-1 rounded-md text-[11px] font-sans font-extrabold bg-[#1e293b] hover:bg-[#0f172a] text-amber-200 border border-slate-700 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="Place H on q[0] and CNOT on q[0]->q[1]"
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Auto-Wire Bell State</span>
          </button>
        </div>

        {/* Right action: RUN CIRCUIT button */}
        <button
          type="button"
          onClick={onRunSimulation}
          disabled={isRunning || circuit.length === 0}
          className={`px-5 py-2 rounded-xl font-hand text-base sm:text-lg font-black tracking-wider uppercase transition-all duration-150 flex items-center gap-2 shadow-md cursor-pointer ${
            isRunning
              ? 'bg-amber-500 text-slate-950 cursor-wait animate-pulse'
              : circuit.length === 0
              ? 'bg-[#d8cfbe] text-slate-500 border border-amber-900/20 cursor-not-allowed opacity-60'
              : 'bg-[#d8b98f] hover:bg-[#c9a677] text-slate-950 border-2 border-[#b38f5f] hover:shadow-lg active:scale-98 active:translate-y-0.5'
          }`}
          style={{
            boxShadow: circuit.length > 0 ? '0 4px 8px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.6)' : 'none'
          }}
        >
          <Play className={`w-4 h-4 ${isRunning ? 'animate-spin' : 'fill-slate-900'}`} />
          <span>{isRunning ? 'RUNNING...' : '▶ RUN CIRCUIT'}</span>
        </button>
      </div>
    </div>
  );
}
