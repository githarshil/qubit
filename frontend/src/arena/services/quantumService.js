import { computeStatevector, computeIdealProbabilities, getBlochVector } from '../../utils/quantumState.js';
import { validateDuelCircuit, computeFidelity } from '../../utils/duelValidator.js';
import { DUEL_TARGETS, getAllTargets, getRandomTarget } from '../../data/duelTargets.js';

/**
 * Quantum Simulation & Validation Service for Circuit Duel Arena
 * Real mathematical simulator for 2-qubit and multi-wire states.
 */
export const quantumService = {
  /**
   * Validate a player circuit against a target state.
   * Returns { correct, fidelity, playerState, probabilities, message }
   */
  validateCircuit(circuit, target) {
    if (!target) {
      return {
        correct: false,
        fidelity: 0,
        playerState: null,
        probabilities: { '00': 1, '01': 0, '10': 0, '11': 0 },
        message: 'No target specified.',
      };
    }

    // Filter to gates on active computational qubits (0 and 1) for 2-qubit duel simulation
    const activeCircuit = circuit.filter(g => {
      if (g.type === 'CNOT' || g.type === 'SWAP') {
        return g.control <= 1 && g.target <= 1;
      }
      return g.target <= 1;
    });

    const valResult = validateDuelCircuit(activeCircuit, target);
    const probs = computeIdealProbabilities(activeCircuit);

    return {
      correct: valResult.correct,
      fidelity: valResult.fidelity,
      playerState: valResult.playerState,
      probabilities: probs,
      message: valResult.message,
      threshold: target.fidelityThreshold || 0.98,
    };
  },

  /**
   * Get probabilities and statevector for current circuit
   */
  simulateCircuit(circuit) {
    const activeCircuit = circuit.filter(g => {
      if (g.type === 'CNOT' || g.type === 'SWAP') {
        return g.control <= 1 && g.target <= 1;
      }
      return g.target <= 1;
    });

    const state = computeStatevector(activeCircuit);
    const probs = computeIdealProbabilities(activeCircuit);
    return { state, probs };
  },

  /**
   * Target metadata and ideal visualization type
   */
  getTargetInfo(target) {
    if (!target) return null;

    let type = 'single';
    if (target.id.startsWith('bell') || target.id === 'entangled-phase') {
      type = 'entangled';
    } else if (target.id.includes('swap')) {
      type = 'swap';
    } else if (target.id.includes('phase')) {
      type = 'phase';
    }

    return {
      ...target,
      visualizationType: type,
    };
  },

  /**
   * Format state amplitudes into human readable strings e.g. "0.707 |00⟩ + 0.707 |11⟩"
   */
  formatStatevector(sv) {
    if (!sv || sv.length === 0) return '|00⟩';
    const states = ['00', '01', '10', '11'];
    const parts = [];

    sv.forEach(([r, i], idx) => {
      const magSq = r * r + i * i;
      if (magSq > 0.001) {
        let coeff = '';
        if (Math.abs(r - 1 / Math.sqrt(2)) < 0.01 && Math.abs(i) < 0.01) coeff = '1/√2 ';
        else if (Math.abs(r + 1 / Math.sqrt(2)) < 0.01 && Math.abs(i) < 0.01) coeff = '-1/√2 ';
        else if (Math.abs(r - 1) < 0.01 && Math.abs(i) < 0.01) coeff = '';
        else if (Math.abs(r + 1) < 0.01 && Math.abs(i) < 0.01) coeff = '-';
        else if (Math.abs(i - 1 / Math.sqrt(2)) < 0.01 && Math.abs(r) < 0.01) coeff = 'i/√2 ';
        else if (Math.abs(r) > 0.01 && Math.abs(i) > 0.01) coeff = `(${r.toFixed(2)}+${i.toFixed(2)}i) `;
        else if (Math.abs(i) > 0.01) coeff = `${i.toFixed(2)}i `;
        else coeff = `${r.toFixed(2)} `;

        parts.push(`${coeff}|${states[idx]}⟩`);
      }
    });

    return parts.length > 0 ? parts.join(' + ') : '|00⟩';
  },

  getRandomTarget,
  DUEL_TARGETS,
};
