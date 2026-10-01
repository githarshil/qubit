/**
 * Circuit Duel — Quantum State Validation Service
 * 
 * Validates player circuits by computing statevector fidelity
 * against the target state. Uses the existing quantumState simulator.
 * 
 * Architecture: clean service abstraction so a real backend
 * quantum simulator can be plugged in later.
 */

import { computeStatevector } from './quantumState';

/**
 * Compute fidelity between two statevectors.
 * F = |⟨ψ_target|ψ_player⟩|²
 * 
 * Both statevectors are arrays of [real, imag] complex amplitudes.
 */
export function computeFidelity(playerState, targetState) {
  if (!playerState || !targetState) return 0;
  if (playerState.length !== targetState.length) return 0;

  // Inner product ⟨target|player⟩
  let realPart = 0;
  let imagPart = 0;

  for (let i = 0; i < playerState.length; i++) {
    // ⟨target_i|player_i⟩ = conj(target_i) * player_i
    const [tr, ti] = targetState[i];
    const [pr, pi] = playerState[i];
    realPart += tr * pr + ti * pi;   // real part of conj(t) * p
    imagPart += tr * pi - ti * pr;   // imag part of conj(t) * p
  }

  // Fidelity = |inner_product|²
  const fidelity = realPart * realPart + imagPart * imagPart;
  return Math.min(1, Math.max(0, fidelity));
}

/**
 * Validate a player's circuit against a duel target.
 * 
 * @param {Array} circuit - The player's gate array
 * @param {Object} target - A target from duelTargets.js
 * @returns {Object} { correct, fidelity, playerState, message }
 */
export function validateDuelCircuit(circuit, target) {
  if (!circuit || circuit.length === 0) {
    return {
      correct: false,
      fidelity: 0,
      playerState: null,
      message: 'No gates placed. Build your circuit!',
    };
  }

  if (!target || !target.expectedState) {
    return {
      correct: false,
      fidelity: 0,
      playerState: null,
      message: 'Invalid target state.',
    };
  }

  // Compute the player's resulting statevector
  const playerState = computeStatevector(circuit);
  
  // Compute fidelity
  const fidelity = computeFidelity(playerState, target.expectedState);
  const threshold = target.fidelityThreshold || 0.98;
  const correct = fidelity >= threshold;

  return {
    correct,
    fidelity: Math.round(fidelity * 10000) / 10000,
    playerState,
    message: correct
      ? `Circuit verified! Fidelity: ${(fidelity * 100).toFixed(1)}%`
      : `Fidelity ${(fidelity * 100).toFixed(1)}% — needs ${(threshold * 100).toFixed(0)}% to pass.`,
  };
}
