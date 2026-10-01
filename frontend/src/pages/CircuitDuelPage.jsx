import React, { useCallback, useEffect } from 'react';
import ArenaBackground from '../arena/components/ArenaBackground';
import ArenaLanding from '../arena/components/ArenaLanding';
import DifficultySelect from '../arena/components/DifficultySelect';
import DuelIntro from '../arena/components/DuelIntro';
import MatchHeader from '../arena/components/MatchHeader';
import TargetStateCard from '../arena/components/TargetStateCard';
import CircuitWorkbench from '../arena/components/CircuitWorkbench';
import OpponentPanel from '../arena/components/OpponentPanel';
import Scoreboard from '../arena/components/Scoreboard';
import PlayerMiniCard from '../arena/components/PlayerMiniCard';
import VerificationModal from '../arena/components/VerificationModal';
import RoundTransition from '../arena/components/RoundTransition';
import MatchResult from '../arena/components/MatchResult';

import { useMatch, MATCH_PHASES } from '../arena/hooks/useMatch';
import { useRoundTimer } from '../arena/hooks/useRoundTimer';
import { useCircuit } from '../arena/hooks/useCircuit';

/**
 * CircuitDuelPage — ⚛️ CIRCUIT DUEL ARENA
 * Complete interactive quantum battle experience supporting PvP and PvAI.
 */
export default function CircuitDuelPage({ onBack = () => {} }) {
  const {
    phase,
    setPhase,
    gameMode,
    selectMode,
    aiDifficulty,
    selectDifficulty,
    opponentProfile,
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
  } = useMatch();

  // Circuit state management hook
  const {
    circuit,
    setCircuit,
    toggleGate,
    clear,
    undo,
    redo,
    canUndo,
    canRedo,
    recentPulse,
  } = useCircuit([]);

  // Auto-submit handler when timer runs out
  const handleTimeUp = useCallback(() => {
    if (phase === MATCH_PHASES.PLAYING) {
      submitCircuit(circuit, true);
    }
  }, [phase, circuit, submitCircuit]);

  // Round timer hook
  const {
    timeLeft,
    totalTime,
    pct,
    isUrgent,
    isWarning,
    reset: resetTimer,
  } = useRoundTimer(
    currentTarget?.timeLimit || 90,
    handleTimeUp,
    phase === MATCH_PHASES.PLAYING && !isVerifying
  );

  // Reset timer and circuit when currentTarget changes on new round
  useEffect(() => {
    if (currentTarget) {
      resetTimer(currentTarget.timeLimit || 90);
      setCircuit([]);
    }
  }, [currentTarget, resetTimer, setCircuit]);

  // Handle user manual submit button click
  const handleSubmit = () => {
    submitCircuit(circuit, false);
  };

  return (
    <ArenaBackground>
      {/* ═══════════════════════════════════════════════════════
          PAGE 1: ARENA LANDING
          ═══════════════════════════════════════════════════════ */}
      {phase === MATCH_PHASES.LANDING && (
        <ArenaLanding
          onSelectMode={selectMode}
          onBack={onBack}
          playerXP={playerXP}
          winStreak={winStreak}
        />
      )}

      {/* ═══════════════════════════════════════════════════════
          PAGE 1.5: AI DIFFICULTY SELECT (if PvAI chosen)
          ═══════════════════════════════════════════════════════ */}
      {phase === MATCH_PHASES.DIFFICULTY && (
        <DifficultySelect
          onSelectDifficulty={selectDifficulty}
          onBack={() => setPhase(MATCH_PHASES.LANDING)}
        />
      )}

      {/* ═══════════════════════════════════════════════════════
          PAGE 2: VS INTRO SCREEN
          ═══════════════════════════════════════════════════════ */}
      {phase === MATCH_PHASES.VS_INTRO && (
        <DuelIntro
          gameMode={gameMode}
          opponentProfile={opponentProfile}
          onStartMatch={startMatch}
          onBack={() => setPhase(MATCH_PHASES.LANDING)}
        />
      )}

      {/* ═══════════════════════════════════════════════════════
          PAGE 3: CIRCUIT ARENA WORKBENCH
          ═══════════════════════════════════════════════════════ */}
      {phase === MATCH_PHASES.PLAYING && (
        <div className="relative w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-4">
          {/* Top Status Header Bar */}
          <MatchHeader
            currentRound={currentRound}
            totalRounds={totalRounds}
            playerScore={playerScore}
            opponentScore={opponentScore}
            timeLeft={timeLeft}
            totalTime={totalTime}
            isUrgent={isUrgent}
            isWarning={isWarning}
          />

          {/* Main 2-Column Duel Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left Column (8 cols): Target State + Circuit Workbench */}
            <div className="lg:col-span-8 flex flex-col gap-4 order-1">
              {/* Target State Card */}
              <TargetStateCard target={currentTarget} />

              {/* Circuit Workbench */}
              <CircuitWorkbench
                circuit={circuit}
                onToggleGate={toggleGate}
                onClear={clear}
                onUndo={undo}
                onRedo={redo}
                canUndo={canUndo}
                canRedo={canRedo}
                onSubmit={handleSubmit}
                isSubmitting={isVerifying}
                recentPulse={recentPulse}
              />
            </div>

            {/* Right Column (4 cols): Opponent status, Scoreboard, Player mini card */}
            <div className="lg:col-span-4 flex flex-col gap-4 order-2">
              {/* Opponent Panel */}
              <OpponentPanel
                gameMode={gameMode}
                opponentProfile={opponentProfile}
                aiStatus={aiState.status}
                aiProgress={aiState.progress}
                currentStepIndex={aiState.currentStep}
              />

              {/* Scoreboard */}
              <Scoreboard
                playerScore={playerScore}
                opponentScore={opponentScore}
                totalRounds={totalRounds}
              />

              {/* Player Mini Card */}
              <PlayerMiniCard
                playerName="You"
                playerXP={playerXP}
              />
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          INTERACTIVE MODAL: VERIFICATION & SIMULATION
          ═══════════════════════════════════════════════════════ */}
      <VerificationModal
        isOpen={isVerifying}
        target={currentTarget}
        validationResult={validationResult}
        onProceed={acceptRoundOutcome}
        onTryAgain={tryAgain}
      />

      {/* ═══════════════════════════════════════════════════════
          ROUND TRANSITION
          ═══════════════════════════════════════════════════════ */}
      {phase === MATCH_PHASES.ROUND_RESULT && (
        <RoundTransition
          currentRound={currentRound}
          totalRounds={totalRounds}
          roundResult={roundResult}
          playerScore={playerScore}
          opponentScore={opponentScore}
          onNextRound={nextRound}
        />
      )}

      {/* ═══════════════════════════════════════════════════════
          VICTORY / DEFEAT FINALE SCREEN
          ═══════════════════════════════════════════════════════ */}
      {phase === MATCH_PHASES.MATCH_RESULT && (
        <MatchResult
          playerScore={playerScore}
          opponentScore={opponentScore}
          playerXP={matchResult?.finalXP ?? playerXP}
          playerELO={matchResult?.finalELO ?? playerELO}
          winStreak={matchResult?.streak ?? winStreak}
          opponentProfile={opponentProfile}
          onRematch={rematch}
          onReturnToArena={() => setPhase(MATCH_PHASES.LANDING)}
        />
      )}
    </ArenaBackground>
  );
}
