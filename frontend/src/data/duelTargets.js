/**
 * Circuit Duel — Target State Definitions
 * 
 * Data-driven target library for Circuit Duel rounds.
 * Each target describes the quantum state the player must build,
 * along with display metadata and expected statevector for validation.
 */

export const DUEL_TARGETS = {
  beginner: [
    {
      id: 'ket-0',
      title: 'Ground State',
      notation: '|0⟩',
      description: 'Keep qubit 0 in the ground state. No gates needed!',
      difficulty: 'beginner',
      timeLimit: 60,
      xpReward: 50,
      // Expected statevector amplitudes [|00⟩, |01⟩, |10⟩, |11⟩]
      expectedState: [[1, 0], [0, 0], [0, 0], [0, 0]],
      fidelityThreshold: 0.99,
    },
    {
      id: 'ket-1',
      title: 'Bit Flip',
      notation: '|1⟩',
      description: 'Flip qubit 0 from |0⟩ to |1⟩ using a single gate.',
      difficulty: 'beginner',
      timeLimit: 60,
      xpReward: 75,
      expectedState: [[0, 0], [0, 0], [1, 0], [0, 0]],
      fidelityThreshold: 0.99,
    },
    {
      id: 'ket-plus',
      title: 'Plus State',
      notation: '|+⟩ = (|0⟩ + |1⟩) / √2',
      description: 'Create equal superposition on qubit 0.',
      difficulty: 'beginner',
      timeLimit: 75,
      xpReward: 100,
      expectedState: [[1 / Math.sqrt(2), 0], [0, 0], [1 / Math.sqrt(2), 0], [0, 0]],
      fidelityThreshold: 0.98,
    },
    {
      id: 'ket-minus',
      title: 'Minus State',
      notation: '|−⟩ = (|0⟩ − |1⟩) / √2',
      description: 'Create the minus superposition on qubit 0.',
      difficulty: 'beginner',
      timeLimit: 75,
      xpReward: 100,
      expectedState: [[1 / Math.sqrt(2), 0], [0, 0], [-1 / Math.sqrt(2), 0], [0, 0]],
      fidelityThreshold: 0.98,
    },
  ],
  intermediate: [
    {
      id: 'bell-phi-plus',
      title: 'Bell State',
      notation: '|Φ+⟩ = (|00⟩ + |11⟩) / √2',
      description: 'Create maximal entanglement between two qubits.',
      difficulty: 'intermediate',
      timeLimit: 90,
      xpReward: 150,
      expectedState: [[1 / Math.sqrt(2), 0], [0, 0], [0, 0], [1 / Math.sqrt(2), 0]],
      fidelityThreshold: 0.98,
    },
    {
      id: 'bell-phi-minus',
      title: 'Bell Φ⁻ State',
      notation: '|Φ−⟩ = (|00⟩ − |11⟩) / √2',
      description: 'Create the Φ⁻ Bell state with relative phase.',
      difficulty: 'intermediate',
      timeLimit: 90,
      xpReward: 150,
      expectedState: [[1 / Math.sqrt(2), 0], [0, 0], [0, 0], [-1 / Math.sqrt(2), 0]],
      fidelityThreshold: 0.98,
    },
    {
      id: 'bell-psi-plus',
      title: 'Bell Ψ⁺ State',
      notation: '|Ψ+⟩ = (|01⟩ + |10⟩) / √2',
      description: 'Create the Ψ⁺ Bell state — anti-correlated entanglement.',
      difficulty: 'intermediate',
      timeLimit: 90,
      xpReward: 150,
      expectedState: [[0, 0], [1 / Math.sqrt(2), 0], [1 / Math.sqrt(2), 0], [0, 0]],
      fidelityThreshold: 0.98,
    },
    {
      id: 'phase-state',
      title: 'Phase State',
      notation: '|i⟩ = (|0⟩ + i|1⟩) / √2',
      description: 'Apply a phase rotation to create the |i⟩ state.',
      difficulty: 'intermediate',
      timeLimit: 90,
      xpReward: 125,
      expectedState: [[1 / Math.sqrt(2), 0], [0, 0], [0, 1 / Math.sqrt(2)], [0, 0]],
      fidelityThreshold: 0.95,
    },
  ],
  advanced: [
    {
      id: 'swap-state',
      title: 'SWAP Circuit',
      notation: '|10⟩ → |01⟩',
      description: 'Swap the states of two qubits using the SWAP gate.',
      difficulty: 'advanced',
      timeLimit: 120,
      xpReward: 200,
      // Starting from |10⟩ (X on q0, then SWAP → |01⟩)
      expectedState: [[0, 0], [1, 0], [0, 0], [0, 0]],
      fidelityThreshold: 0.98,
    },
    {
      id: 'entangled-phase',
      title: 'Entangled Phase',
      notation: '(|00⟩ + i|11⟩) / √2',
      description: 'Create a Bell-like state with a complex phase on the |11⟩ component.',
      difficulty: 'advanced',
      timeLimit: 120,
      xpReward: 250,
      expectedState: [[1 / Math.sqrt(2), 0], [0, 0], [0, 0], [0, 1 / Math.sqrt(2)]],
      fidelityThreshold: 0.95,
    },
  ],
};

/**
 * Get all targets as a flat array
 */
export function getAllTargets() {
  return [
    ...DUEL_TARGETS.beginner,
    ...DUEL_TARGETS.intermediate,
    ...DUEL_TARGETS.advanced,
  ];
}

/**
 * Pick a random target from a given difficulty tier
 */
export function getRandomTarget(difficulty = 'intermediate') {
  const pool = DUEL_TARGETS[difficulty] || DUEL_TARGETS.intermediate;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Get a target by its ID
 */
export function getTargetById(id) {
  return getAllTargets().find(t => t.id === id) || null;
}
