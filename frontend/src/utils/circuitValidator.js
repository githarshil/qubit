/**
 * Quantum Circuit Experiment Validation Rules & Evaluator
 * 
 * Provides deterministic, rule-based circuit validation for QuantumQuest experiments.
 * States:
 * - 'VALID': Circuit satisfies experiment criteria
 * - 'INVALID': Circuit violates a rule (e.g. reversed CNOT, wrong qubit)
 * - 'INCOMPLETE': Circuit is on the right track but needs remaining gates
 * - 'EMPTY': No gates placed yet
 */

export const EXPERIMENT_RULES = {
  'bell-state': {
    id: 'bell-state',
    title: 'Create a Bell State |Φ⁺⟩',
    description: 'Synthesize maximal entanglement (|00⟩ + |11⟩)/√2 using H on q[0] and CNOT (q[0] → q[1]).',
    qubits: 2,
    targetState: '|Φ⁺⟩ = (|00⟩ + |11⟩)/√2',
    validate: (gates = []) => {
      if (!gates || gates.length === 0) {
        return {
          status: 'EMPTY',
          title: 'NOVA TIP',
          message: 'Drag an H (Hadamard) gate onto q[0] to begin.',
          hint: 'Place H on q[0]',
        };
      }

      const getTarget = g => (g.target !== undefined ? g.target : g.qubit);
      const hGates = gates.filter(g => g.type === 'H');
      const cnotGates = gates.filter(g => g.type === 'CNOT');
      const otherGates = gates.filter(g => !['H', 'CNOT'].includes(g.type));

      // Check for incorrect gates
      if (otherGates.length > 0) {
        const first = otherGates[0];
        return {
          status: 'INVALID',
          title: 'NOVA CHECK',
          message: `The ${first.type} gate is not needed for the canonical |Φ⁺⟩ Bell state. Stick to H and CNOT.`,
          hint: `Remove ${first.type} gate`,
        };
      }

      // Check for misplaced H gate
      const hOnQ0 = hGates.find(g => getTarget(g) === 0);
      const hOnQ1 = hGates.find(g => getTarget(g) === 1);

      if (hOnQ1 && !hOnQ0) {
        return {
          status: 'INVALID',
          title: 'NOVA CHECK',
          message: 'You placed the H gate on q[1]. For this experiment, place H on q[0] to create the control superposition.',
          hint: 'Move H to q[0]',
        };
      }

      // If no H gate yet
      if (!hOnQ0) {
        return {
          status: 'INCOMPLETE',
          title: 'NOVA TIP',
          message: 'Place an H gate on q[0] first to put it into superposition.',
          hint: 'Add H on q[0]',
        };
      }

      // We have H on q[0]. Check CNOT.
      if (cnotGates.length === 0) {
        return {
          status: 'INCOMPLETE',
          title: 'NOVA TIP',
          message: 'Good start! q[0] is in superposition. Now connect a CNOT gate from q[0] (control) to q[1] (target).',
          hint: 'Add CNOT q[0] → q[1]',
        };
      }

      // Check CNOT orientation
      const validCnot = cnotGates.find(g => g.control === 0 && getTarget(g) === 1);
      const reversedCnot = cnotGates.find(g => g.control === 1 && getTarget(g) === 0);

      if (reversedCnot && !validCnot) {
        return {
          status: 'INVALID',
          title: 'NOVA CHECK',
          message: 'Almost! Your CNOT is targeting q[0]. For this experiment, q[0] must be the control (●) and q[1] the target (⊕).',
          hint: 'Reverse CNOT direction (q[0] → q[1])',
        };
      }

      if (!validCnot) {
        return {
          status: 'INVALID',
          title: 'NOVA CHECK',
          message: 'Connect the CNOT with q[0] as control and q[1] as target.',
          hint: 'CNOT q[0] → q[1]',
        };
      }

      // Check gate order (H must precede CNOT)
      if (hOnQ0.step >= validCnot.step) {
        return {
          status: 'INVALID',
          title: 'NOVA CHECK',
          message: 'The H gate must come BEFORE the CNOT in the circuit timeline (H at step 1, CNOT at step 2).',
          hint: 'Move H before CNOT',
        };
      }

      // Perfect Bell State
      return {
        status: 'VALID',
        title: 'NOVA CHECK',
        message: 'Perfect! Hadamard on q[0] followed by CNOT (q[0] → q[1]) synthesizes the Bell State |Φ⁺⟩.',
        hint: 'Circuit is ready to simulate!',
      };
    },
  },
  'superposition': {
    id: 'superposition',
    title: 'Single-Qubit Superposition',
    description: 'Place q[0] into equal superposition |+⟩ = (|0⟩ + |1⟩)/√2.',
    qubits: 1,
    validate: (gates = []) => {
      if (!gates || gates.length === 0) {
        return {
          status: 'EMPTY',
          title: 'NOVA TIP',
          message: 'Attach an H (Hadamard) gate to q[0] to create superposition.',
          hint: 'Place H on q[0]',
        };
      }

      const getTarget = g => (g.target !== undefined ? g.target : g.qubit);
      const hOnQ0 = gates.find(g => g.type === 'H' && getTarget(g) === 0);
      const hOnQ1 = gates.find(g => g.type === 'H' && getTarget(g) === 1);
      const nonH = gates.filter(g => g.type !== 'H');

      if (nonH.length > 0) {
        return {
          status: 'INVALID',
          title: 'NOVA CHECK',
          message: `The ${nonH[0].type} gate is not needed for single-qubit superposition. Stick to an H gate on q[0].`,
          hint: `Remove ${nonH[0].type} gate`,
        };
      }

      if (hOnQ1 && !hOnQ0) {
        return {
          status: 'INVALID',
          title: 'NOVA CHECK',
          message: 'You placed H on wire q[1]. For this experiment, place H on wire q[0].',
          hint: 'Move H to q[0]',
        };
      }

      if (hOnQ0) {
        return {
          status: 'VALID',
          title: 'NOVA CHECK',
          message: 'Hadamard placed on q[0]! State vector is in equal superposition |+⟩ = (|0⟩ + |1⟩)/√2.',
          hint: 'Ready to simulate',
        };
      }

      return {
        status: 'INCOMPLETE',
        title: 'NOVA TIP',
        message: 'Attach an H gate to q[0] to create superposition.',
        hint: 'Add H gate on q[0]',
      };
    },
  },
};

/**
 * Validate current circuit against the target experiment.
 */
export function validateCircuit(circuit = [], experimentId = 'bell-state') {
  const rule = EXPERIMENT_RULES[experimentId] || EXPERIMENT_RULES['bell-state'];
  return rule.validate(circuit);
}

/**
 * Build human-readable structured context object describing the circuit for NOVA AI.
 */
export function buildNovaCircuitContext(circuit = [], experimentId = 'bell-state', simResult = null) {
  const getTarget = g => (g.target !== undefined ? g.target : g.qubit);
  const sorted = [...circuit].sort((a, b) => a.step - b.step);
  
  const gateDescriptions = sorted.map(g => {
    if (g.type === 'CNOT') {
      return `Step ${g.step + 1}: CNOT (control: q[${g.control}], target: q[${getTarget(g)}])`;
    }
    if (g.type === 'SWAP') {
      return `Step ${g.step + 1}: SWAP (q[${g.control ?? 0}] ↔ q[${getTarget(g)}])`;
    }
    return `Step ${g.step + 1}: ${g.type} on q[${getTarget(g)}]`;
  });

  const validation = validateCircuit(circuit, experimentId);

  return {
    qubits: 2,
    initial_state: '|00⟩',
    current_experiment: experimentId,
    circuit_depth: sorted.length > 0 ? Math.max(...sorted.map(g => g.step)) + 1 : 0,
    total_gates: sorted.length,
    gate_sequence: gateDescriptions,
    validation_status: validation.status,
    validation_feedback: validation.message,
    simulation_result: simResult ? {
      passed: simResult.passed,
      counts: simResult.counts,
      probabilities: simResult.probabilities,
    } : null,
  };
}
