import React from 'react';

export const ARENA_GATES = [
  { type: 'H', label: 'H', name: 'Hadamard', bg: '#8b5cf6', border: '#7c3aed', text: '#ffffff' },
  { type: 'X', label: 'X', name: 'Pauli-X', bg: '#0284c7', border: '#0369a1', text: '#ffffff' },
  { type: 'Y', label: 'Y', name: 'Pauli-Y', bg: '#16a34a', border: '#15803d', text: '#ffffff' },
  { type: 'Z', label: 'Z', name: 'Pauli-Z', bg: '#ea580c', border: '#c2410c', text: '#ffffff' },
  { type: 'S', label: 'S', name: 'Phase S', bg: '#db2777', border: '#be185d', text: '#ffffff' },
  { type: 'T', label: 'T', name: 'Phase T', bg: '#e11d48', border: '#be123c', text: '#ffffff' },
  { type: 'CNOT', label: '●—⊕', name: 'CNOT', bg: '#d97706', border: '#b45309', text: '#ffffff', isTwoQubit: true },
  { type: 'SWAP', label: '↔', name: 'SWAP', bg: '#0d9488', border: '#0f766e', text: '#ffffff', isTwoQubit: true },
  { type: 'RX', label: 'Rx(θ)', name: 'RX(θ)', bg: '#7c3aed', border: '#6d28d9', text: '#ffffff' },
  { type: 'RY', label: 'Ry(θ)', name: 'RY(θ)', bg: '#2563eb', border: '#1d4ed8', text: '#ffffff' },
  { type: 'RZ', label: 'Rz(θ)', name: 'RZ(θ)', bg: '#059669', border: '#047857', text: '#ffffff' },
];

/**
 * GatePalette Component
 * Displays the colorful tactile quantum gate chips matching the Circuit Workbench in the mockup!
 */
export default function GatePalette({
  selectedGateType = 'H',
  onSelectGate,
  disabled = false,
}) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1.5 scrollbar-thin select-none">
      {ARENA_GATES.map((gate) => {
        const isSelected = selectedGateType === gate.type;

        return (
          <button
            key={gate.type}
            type="button"
            onClick={() => onSelectGate(gate.type)}
            disabled={disabled}
            title={`${gate.name} Gate`}
            className={`flex-shrink-0 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl font-mono text-xs sm:text-sm font-black transition-all duration-150 cursor-pointer shadow-md ${
              isSelected
                ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-[#faf7ed] scale-105 -translate-y-0.5 z-10'
                : 'hover:scale-102 hover:-translate-y-0.5 opacity-90 hover:opacity-100 active:scale-95'
            } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
            style={{
              backgroundColor: gate.bg,
              borderColor: gate.border,
              borderWidth: '1.5px',
              color: gate.text,
              boxShadow: isSelected ? '0 4px 12px rgba(0,0,0,0.25)' : '0 2px 5px rgba(0,0,0,0.15)',
            }}
          >
            {gate.label}
          </button>
        );
      })}
    </div>
  );
}
