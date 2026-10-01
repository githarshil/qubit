import { useState, useCallback } from 'react';

export function useCircuit(initialCircuit = []) {
  const [circuit, setCircuit] = useState(initialCircuit);
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [recentPulse, setRecentPulse] = useState(null); // { qubitIdx, stepIdx, timestamp }

  const pushState = useCallback((newCircuit, pulseInfo = null) => {
    setHistory(prev => [...prev.slice(-25), circuit]);
    setRedoStack([]);
    setCircuit(newCircuit);
    if (pulseInfo) {
      setRecentPulse({ ...pulseInfo, timestamp: Date.now() });
    }
  }, [circuit]);

  const undo = useCallback(() => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setRedoStack(prev => [circuit, ...prev]);
    setCircuit(previous);
    setHistory(prev => prev.slice(0, -1));
  }, [circuit, history]);

  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setHistory(prev => [...prev, circuit]);
    setCircuit(next);
    setRedoStack(prev => prev.slice(1));
  }, [circuit, redoStack]);

  const clear = useCallback(() => {
    if (circuit.length === 0) return;
    pushState([]);
  }, [circuit, pushState]);

  const toggleGate = useCallback((qubitIdx, stepIdx, gateType) => {
    // Check if a gate already occupies this cell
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
      // Remove existing gate
      const updated = [...circuit];
      updated.splice(existingIndex, 1);
      pushState(updated);
      return;
    }

    // Place new gate
    let newGate;
    if (gateType === 'CNOT') {
      // Target is neighbor qubit (or 1 if at 0, 0 if at 1, 1 if at 2)
      const targetQubit = qubitIdx === 0 ? 1 : qubitIdx === 1 ? 0 : 1;
      newGate = { type: 'CNOT', control: qubitIdx, target: targetQubit, step: stepIdx };
    } else if (gateType === 'SWAP') {
      const targetQubit = qubitIdx === 0 ? 1 : qubitIdx === 1 ? 2 : 1;
      newGate = { type: 'SWAP', control: Math.min(qubitIdx, targetQubit), target: Math.max(qubitIdx, targetQubit), step: stepIdx };
    } else {
      newGate = { type: gateType, target: qubitIdx, step: stepIdx };
    }

    pushState([...circuit, newGate], { qubitIdx, stepIdx });
  }, [circuit, pushState]);

  const setEntireCircuit = useCallback((newCircuit) => {
    setCircuit(newCircuit);
    setHistory([]);
    setRedoStack([]);
  }, []);

  return {
    circuit,
    setCircuit: setEntireCircuit,
    toggleGate,
    clear,
    undo,
    redo,
    canUndo: history.length > 0,
    canRedo: redoStack.length > 0,
    recentPulse,
  };
}
