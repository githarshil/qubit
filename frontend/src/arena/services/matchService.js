import { DUEL_TARGETS } from '../../data/duelTargets.js';

export const MATCH_CONFIG = {
  TOTAL_ROUNDS: 5,
  ROUNDS_TO_WIN: 3,
};

/**
 * Get target for a given round number
 */
export function getTargetForRound(roundNumber) {
  let pool;
  if (roundNumber === 1) {
    // Round 1: friendly beginner/intermediate target
    pool = [...DUEL_TARGETS.beginner, DUEL_TARGETS.intermediate[0]];
  } else if (roundNumber === 2) {
    // Round 2: Bell state as highlighted in mockup!
    const bell = DUEL_TARGETS.intermediate.find(t => t.id === 'bell-phi-plus');
    if (bell) return bell;
    pool = DUEL_TARGETS.intermediate;
  } else if (roundNumber === 3) {
    pool = DUEL_TARGETS.intermediate;
  } else if (roundNumber === 4) {
    pool = [...DUEL_TARGETS.intermediate, ...DUEL_TARGETS.advanced];
  } else {
    pool = DUEL_TARGETS.advanced;
  }

  const selected = pool[Math.floor(Math.random() * pool.length)];
  return selected;
}

/**
 * Determine round winner given player submission and AI state
 */
export function evaluateRoundOutcome({
  playerCorrect,
  playerFidelity,
  aiStatus,
  target,
  timedOut = false,
}) {
  const aiWon = aiStatus === 'solved' || aiStatus === 'submitted';

  let winner = 'none';
  let xpGained = 0;
  let eloGained = 0;

  if (playerCorrect && !aiWon) {
    winner = 'player';
    xpGained = target?.xpReward || 150;
    eloGained = 20 + Math.floor(Math.random() * 8);
  } else if (!playerCorrect && aiWon) {
    winner = 'opponent';
    xpGained = Math.max(10, Math.floor((playerFidelity || 0) * 40));
  } else if (playerCorrect && aiWon) {
    // Both correct: player proactive manual submission gives player the edge
    winner = 'player';
    xpGained = target?.xpReward || 150;
    eloGained = 15 + Math.floor(Math.random() * 6);
  } else {
    winner = 'none';
    xpGained = Math.max(5, Math.floor((playerFidelity || 0) * 25));
  }

  return {
    winner,
    xpGained,
    eloGained,
    timedOut,
  };
}

/**
 * Calculate match-level win streak and bonus rewards
 */
export function calculateMatchRewards({ playerScore, opponentScore, totalXP, totalELO }) {
  const isVictory = playerScore > opponentScore;
  const streakKey = 'quantum_quest_duel_streak';
  let currentStreak = 0;

  try {
    const saved = localStorage.getItem(streakKey);
    currentStreak = saved ? parseInt(saved, 10) || 0 : 0;
  } catch {}

  if (isVictory) {
    currentStreak += 1;
    try {
      localStorage.setItem(streakKey, currentStreak.toString());
    } catch {}
  } else {
    currentStreak = 0;
    try {
      localStorage.setItem(streakKey, '0');
    } catch {}
  }

  const streakBonusXP = isVictory ? Math.min(100, currentStreak * 25) : 0;

  return {
    isVictory,
    finalXP: totalXP + streakBonusXP,
    finalELO: totalELO + (isVictory ? 15 : -8),
    streak: currentStreak,
    streakBonusXP,
  };
}
