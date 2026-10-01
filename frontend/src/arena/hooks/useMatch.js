import { useState, useRef, useCallback, useEffect } from 'react';
import { getTargetForRound, evaluateRoundOutcome, calculateMatchRewards } from '../services/matchService';
import { createAIOpponentSession, AI_PROFILES } from '../services/aiService';
import { quantumService } from '../services/quantumService';

export const MATCH_PHASES = {
  LANDING: 'landing',
  DIFFICULTY: 'difficulty',
  VS_INTRO: 'vs_intro',
  PLAYING: 'playing',
  ROUND_RESULT: 'round_result',
  MATCH_RESULT: 'match_result',
};

export function useMatch() {
  const [phase, setPhase] = useState(MATCH_PHASES.LANDING);
  const [gameMode, setGameMode] = useState('pvai'); // 'pvp' | 'pvai'
  const [aiDifficulty, setAiDifficulty] = useState('apprentice');

  // Match progression
  const [currentRound, setCurrentRound] = useState(1);
  const totalRounds = 5;
  const [playerScore, setPlayerScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [playerXP, setPlayerXP] = useState(0);
  const [playerELO, setPlayerELO] = useState(0);
  const [winStreak, setWinStreak] = useState(() => {
    try {
      return parseInt(localStorage.getItem('quantum_quest_duel_streak'), 10) || 0;
    } catch {
      return 0;
    }
  });

  // Current Round State
  const [currentTarget, setCurrentTarget] = useState(null);
  const [validationResult, setValidationResult] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [roundResult, setRoundResult] = useState(null);
  const [matchResult, setMatchResult] = useState(null);

  // AI Opponent Session
  const aiSessionRef = useRef(null);
  const [aiState, setAiState] = useState({
    status: 'idle',
    currentStep: 0,
    progress: 0,
    profile: AI_PROFILES.apprentice,
    isCorrect: false,
  });

  const getOpponentProfile = useCallback(() => {
    if (gameMode === 'pvp') {
      return {
        name: 'Player 2',
        title: 'QUANTUM CHALLENGER',
        roleTag: 'PVP RIVAL',
      };
    }
    return AI_PROFILES[aiDifficulty] || AI_PROFILES.apprentice;
  }, [gameMode, aiDifficulty]);

  // Clean up AI session on unmount
  useEffect(() => {
    return () => {
      if (aiSessionRef.current) {
        aiSessionRef.current.stop();
      }
    };
  }, []);

  const selectMode = (mode) => {
    setGameMode(mode);
    if (mode === 'pvai') {
      setPhase(MATCH_PHASES.DIFFICULTY);
    } else {
      setPhase(MATCH_PHASES.VS_INTRO);
    }
  };

  const selectDifficulty = (diff) => {
    setAiDifficulty(diff);
    setPhase(MATCH_PHASES.VS_INTRO);
  };

  const startRound = useCallback((roundNum) => {
    const target = getTargetForRound(roundNum);
    setCurrentTarget(target);
    setValidationResult(null);
    setIsVerifying(false);
    setRoundResult(null);
    setPhase(MATCH_PHASES.PLAYING);

    // If PvAI, launch AI session
    if (gameMode === 'pvai') {
      if (aiSessionRef.current) aiSessionRef.current.stop();

      const session = createAIOpponentSession(aiDifficulty);
      session.subscribe((update) => {
        setAiState(update);
      });
      aiSessionRef.current = session;
      setTimeout(() => session.start(), 400);
    } else {
      // Simulated PvP opponent status updates
      setAiState({
        status: 'building',
        currentStep: 1,
        progress: 25,
        profile: { name: 'Player 2', title: 'QUANTUM CHALLENGER' },
        isCorrect: false,
      });
    }
  }, [gameMode, aiDifficulty]);

  const startMatch = useCallback(() => {
    setCurrentRound(1);
    setPlayerScore(0);
    setOpponentScore(0);
    setPlayerXP(0);
    setPlayerELO(0);
    setMatchResult(null);
    startRound(1);
  }, [startRound]);

  const submitCircuit = useCallback((circuit, timedOut = false) => {
    if (!currentTarget) return;

    if (aiSessionRef.current) {
      aiSessionRef.current.stop();
    }

    const val = quantumService.validateCircuit(circuit, currentTarget);
    setValidationResult(val);
    setIsVerifying(true);
  }, [currentTarget]);

  const acceptRoundOutcome = useCallback(() => {
    if (!validationResult || !currentTarget) return;

    setIsVerifying(false);

    const outcome = evaluateRoundOutcome({
      playerCorrect: validationResult.correct,
      playerFidelity: validationResult.fidelity,
      aiStatus: aiState.status,
      target: currentTarget,
    });

    const isPlayerWin = outcome.winner === 'player';
    const isOppWin = outcome.winner === 'opponent';

    const newPlayerScore = isPlayerWin ? playerScore + 1 : playerScore;
    const newOppScore = isOppWin ? opponentScore + 1 : opponentScore;

    setPlayerScore(newPlayerScore);
    setOpponentScore(newOppScore);

    if (isPlayerWin) {
      setPlayerXP(prev => prev + outcome.xpGained);
      setPlayerELO(prev => prev + outcome.eloGained);
    }

    setRoundResult({
      ...outcome,
      fidelity: validationResult.fidelity,
      correct: validationResult.correct,
    });

    setPhase(MATCH_PHASES.ROUND_RESULT);
  }, [validationResult, currentTarget, aiState.status, playerScore, opponentScore]);

  const tryAgain = useCallback(() => {
    setIsVerifying(false);
    setValidationResult(null);
  }, []);

  const nextRound = useCallback(() => {
    const isMatchConcluded =
      playerScore >= 3 ||
      opponentScore >= 3 ||
      currentRound >= totalRounds;

    if (isMatchConcluded) {
      const summary = calculateMatchRewards({
        playerScore,
        opponentScore,
        totalXP: playerXP,
        totalELO: playerELO,
      });
      setMatchResult(summary);
      setWinStreak(summary.streak);
      setPhase(MATCH_PHASES.MATCH_RESULT);
    } else {
      const nextR = currentRound + 1;
      setCurrentRound(nextR);
      startRound(nextR);
    }
  }, [playerScore, opponentScore, currentRound, totalRounds, playerXP, playerELO, startRound]);

  const rematch = useCallback(() => {
    setPhase(MATCH_PHASES.LANDING);
    setCurrentRound(1);
    setPlayerScore(0);
    setOpponentScore(0);
    setRoundResult(null);
    setMatchResult(null);
    setValidationResult(null);
    setIsVerifying(false);
  }, []);

  return {
    phase,
    setPhase,
    gameMode,
    selectMode,
    aiDifficulty,
    selectDifficulty,
    opponentProfile: getOpponentProfile(),
    currentRound,
    totalRounds,
    playerScore,
    opponentScore,
    playerXP,
    playerELO,
    winStreak,
    currentTarget,
    startMatch,
    submitCircuit,
    isVerifying,
    validationResult,
    acceptRoundOutcome,
    tryAgain,
    roundResult,
    nextRound,
    matchResult,
    rematch,
    aiState,
  };
}
