/**
 * 2-qubit statevector simulator for Bloch sphere and probability calculations.
 * Applies gates in circuit order to ground state |00⟩.
 * Complex numbers represented as [real, imag] tuples.
 */

function cMul([ar, ai], [br, bi]) {
  return [ar * br - ai * bi, ar * bi + ai * br];
}

function cAdd([ar, ai], [br, bi]) {
  return [ar + br, ai + bi];
}

function applyHadamard(sv, qubit) {
  const inv = 1 / Math.sqrt(2);
  const result = [[0, 0], [0, 0], [0, 0], [0, 0]];

  for (let i = 0; i < 4; i++) {
    const bit = (i >> (1 - qubit)) & 1;
    const partner = i ^ (1 << (1 - qubit));

    if (bit === 0) {
      result[i] = cAdd(result[i], [sv[i][0] * inv, sv[i][1] * inv]);
      result[partner] = cAdd(result[partner], [sv[i][0] * inv, sv[i][1] * inv]);
    } else {
      result[partner] = cAdd(result[partner], [sv[i][0] * inv, sv[i][1] * inv]);
      result[i] = cAdd(result[i], [-sv[i][0] * inv, -sv[i][1] * inv]);
    }
  }

  return result;
}

function applyPauliX(sv, qubit) {
  const result = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (let i = 0; i < 4; i++) {
    const flipped = i ^ (1 << (1 - qubit));
    result[flipped] = cAdd(result[flipped], sv[i]);
  }
  return result;
}

function applyPauliY(sv, qubit) {
  const result = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (let i = 0; i < 4; i++) {
    const bit = (i >> (1 - qubit)) & 1;
    const partner = i ^ (1 << (1 - qubit));
    if (bit === 0) {
      // Y|0⟩ = i|1⟩
      result[partner] = cAdd(result[partner], [-sv[i][1], sv[i][0]]);
    } else {
      // Y|1⟩ = -i|0⟩
      result[partner] = cAdd(result[partner], [sv[i][1], -sv[i][0]]);
    }
  }
  return result;
}

function applyPauliZ(sv, qubit) {
  const result = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (let i = 0; i < 4; i++) {
    const bit = (i >> (1 - qubit)) & 1;
    if (bit === 0) {
      result[i] = [sv[i][0], sv[i][1]];
    } else {
      result[i] = [-sv[i][0], -sv[i][1]];
    }
  }
  return result;
}

function applyS(sv, qubit) {
  const result = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (let i = 0; i < 4; i++) {
    const bit = (i >> (1 - qubit)) & 1;
    if (bit === 0) {
      result[i] = [sv[i][0], sv[i][1]];
    } else {
      // S|1⟩ = i|1⟩
      result[i] = [-sv[i][1], sv[i][0]];
    }
  }
  return result;
}

function applyT(sv, qubit) {
  const inv = 1 / Math.sqrt(2);
  const result = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (let i = 0; i < 4; i++) {
    const bit = (i >> (1 - qubit)) & 1;
    if (bit === 0) {
      result[i] = [sv[i][0], sv[i][1]];
    } else {
      // T|1⟩ = e^(iπ/4)|1⟩ = (inv + i*inv)|1⟩
      result[i] = cMul(sv[i], [inv, inv]);
    }
  }
  return result;
}

function applyCNOT(sv, control, target) {
  const applied = sv.map(c => [...c]);
  for (let i = 0; i < 4; i++) {
    const controlBit = (i >> (1 - control)) & 1;
    if (controlBit === 1) {
      const flipped = i ^ (1 << (1 - target));
      if (i < flipped) {
        const tmp = [...applied[i]];
        applied[i] = [...applied[flipped]];
        applied[flipped] = tmp;
      }
    }
  }
  return applied;
}

function applySWAP(sv) {
  // Swaps |01⟩ (index 1) and |10⟩ (index 2)
  const result = sv.map(c => [...c]);
  const tmp = result[1];
  result[1] = result[2];
  result[2] = tmp;
  return result;
}

function applyRX(sv, qubit, theta = Math.PI / 2) {
  const cos = Math.cos(theta / 2);
  const sin = Math.sin(theta / 2);
  const result = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (let i = 0; i < 4; i++) {
    const partner = i ^ (1 << (1 - qubit));
    // cos * I - i*sin * X
    const term1 = [sv[i][0] * cos, sv[i][1] * cos];
    const term2 = [sv[partner][1] * sin, -sv[partner][0] * sin];
    result[i] = cAdd(result[i], cAdd(term1, term2));
  }
  return result;
}

function applyRY(sv, qubit, theta = Math.PI / 2) {
  const cos = Math.cos(theta / 2);
  const sin = Math.sin(theta / 2);
  const result = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (let i = 0; i < 4; i++) {
    const bit = (i >> (1 - qubit)) & 1;
    const partner = i ^ (1 << (1 - qubit));
    // cos * I - sin * Y
    const term1 = [sv[i][0] * cos, sv[i][1] * cos];
    const sign = bit === 0 ? -1 : 1;
    const term2 = [sv[partner][0] * sin * sign, sv[partner][1] * sin * sign];
    result[i] = cAdd(result[i], cAdd(term1, term2));
  }
  return result;
}

function applyRZ(sv, qubit, theta = Math.PI / 2) {
  const half = theta / 2;
  const result = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (let i = 0; i < 4; i++) {
    const bit = (i >> (1 - qubit)) & 1;
    if (bit === 0) {
      result[i] = cMul(sv[i], [Math.cos(-half), Math.sin(-half)]);
    } else {
      result[i] = cMul(sv[i], [Math.cos(half), Math.sin(half)]);
    }
  }
  return result;
}

export function computeStatevector(circuit = []) {
  let sv = [
    [1, 0], // |00⟩
    [0, 0], // |01⟩
    [0, 0], // |10⟩
    [0, 0], // |11⟩
  ];

  const sorted = [...circuit].sort((a, b) => a.step - b.step);

  for (const gate of sorted) {
    if (gate.type === 'H') {
      sv = applyHadamard(sv, gate.target);
    } else if (gate.type === 'X') {
      sv = applyPauliX(sv, gate.target);
    } else if (gate.type === 'Y') {
      sv = applyPauliY(sv, gate.target);
    } else if (gate.type === 'Z') {
      sv = applyPauliZ(sv, gate.target);
    } else if (gate.type === 'S') {
      sv = applyS(sv, gate.target);
    } else if (gate.type === 'T') {
      sv = applyT(sv, gate.target);
    } else if (gate.type === 'CNOT') {
      sv = applyCNOT(sv, gate.control, gate.target);
    } else if (gate.type === 'SWAP') {
      sv = applySWAP(sv);
    } else if (gate.type === 'RX') {
      sv = applyRX(sv, gate.target, gate.param || Math.PI / 2);
    } else if (gate.type === 'RY') {
      sv = applyRY(sv, gate.target, gate.param || Math.PI / 2);
    } else if (gate.type === 'RZ') {
      sv = applyRZ(sv, gate.target, gate.param || Math.PI / 2);
    }
    // MEASURE is a readout marker, preserved in circuit without altering unitary statevector
  }

  return sv;
}

export function getBlochVector(sv, qubit) {
  let rho00 = [0, 0], rho11 = [0, 0], rho01 = [0, 0];

  if (qubit === 0) {
    rho00 = [sv[0][0]*sv[0][0] + sv[0][1]*sv[0][1] + sv[1][0]*sv[1][0] + sv[1][1]*sv[1][1], 0];
    rho11 = [sv[2][0]*sv[2][0] + sv[2][1]*sv[2][1] + sv[3][0]*sv[3][0] + sv[3][1]*sv[3][1], 0];
    rho01 = cAdd(
      cMul(sv[0], [sv[2][0], -sv[2][1]]),
      cMul(sv[1], [sv[3][0], -sv[3][1]])
    );
  } else {
    rho00 = [sv[0][0]*sv[0][0] + sv[0][1]*sv[0][1] + sv[2][0]*sv[2][0] + sv[2][1]*sv[2][1], 0];
    rho11 = [sv[1][0]*sv[1][0] + sv[1][1]*sv[1][1] + sv[3][0]*sv[3][0] + sv[3][1]*sv[3][1], 0];
    rho01 = cAdd(
      cMul(sv[0], [sv[1][0], -sv[1][1]]),
      cMul(sv[2], [sv[3][0], -sv[3][1]])
    );
  }

  const rx = 2 * rho01[0];
  const ry = 2 * rho01[1];
  const rz = rho00[0] - rho11[0];

  return [rx, ry, rz];
}

export function computeIdealProbabilities(circuit = []) {
  const sv = computeStatevector(circuit);
  const states = ['00', '01', '10', '11'];
  const probs = {};
  for (let i = 0; i < 4; i++) {
    probs[states[i]] = Math.max(0, sv[i][0] * sv[i][0] + sv[i][1] * sv[i][1]);
  }
  return probs;
}
