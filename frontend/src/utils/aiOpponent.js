/**
 * Circuit Duel — AI Opponent Service
 * 
 * Simulates an AI opponent with configurable difficulty.
 * Clean service abstraction so a real AI solver can be plugged in later.
 * 
 * The AI doesn't actually solve circuits — it simulates believable
 * solving behavior with randomized timing and progress updates.
 */

const AI_PROFILES = {
  apprentice: {
    name: 'Qubit Apprentice',
    title: 'QUANTUM APPRENTICE',
    avatar: 'apprentice',
    minSolveTime: 35000,  // 35 seconds minimum
    maxSolveTime: 70000,  // 70 seconds maximum
    accuracy: 0.55,       // 55% chance of correct answer
    progressSpeed: 'slow',
    personality: 'cautious',
  },
  researcher: {
    name: 'Dr. Entangle',
    title: 'QUANTUM RESEARCHER',
    avatar: 'researcher',
    minSolveTime: 18000,
    maxSolveTime: 45000,
    accuracy: 0.75,
    progressSpeed: 'medium',
    personality: 'methodical',
  },
  master: {
    name: 'Prof. Superposition',
    title: 'QUANTUM MASTER',
    avatar: 'master',
    minSolveTime: 8000,
    maxSolveTime: 25000,
    accuracy: 0.92,
    progressSpeed: 'fast',
    personality: 'aggressive',
  },
};

/**
 * Create an AI opponent instance.
 * Returns an object with methods to control the AI's behavior.
 */
export function createAIOpponent(difficulty = 'researcher') {
  const profile = AI_PROFILES[difficulty] || AI_PROFILES.researcher;
  
  let solveTimeout = null;
  let progressInterval = null;
  let currentProgress = 0;
  let status = 'idle'; // 'idle' | 'thinking' | 'building' | 'submitted' | 'correct' | 'incorrect'
  let onStatusChange = null;
  let onProgressChange = null;

  // Randomize solve time within the profile's range
  const solveTime = profile.minSolveTime + 
    Math.random() * (profile.maxSolveTime - profile.minSolveTime);

  function setCallbacks(statusCb, progressCb) {
    onStatusChange = statusCb;
    onProgressChange = progressCb;
  }

  function updateStatus(newStatus) {
    status = newStatus;
    if (onStatusChange) onStatusChange(newStatus);
  }

  function updateProgress(value) {
    currentProgress = value;
    if (onProgressChange) onProgressChange(value);
  }

  function startSolving() {
    updateStatus('thinking');
    updateProgress(0);

    // Transition to "building" after a short delay
    const thinkTime = 1500 + Math.random() * 2000;
    
    setTimeout(() => {
      if (status === 'thinking') {
        updateStatus('building');
      }
    }, thinkTime);

    // Progress updates
    const progressSteps = 20;
    const progressInterval_ = solveTime / progressSteps;
    let step = 0;

    progressInterval = setInterval(() => {
      step++;
      // Add some randomness to progress
      const baseProgress = (step / progressSteps) * 100;
      const jitter = (Math.random() - 0.5) * 10;
      const progress = Math.min(95, Math.max(0, baseProgress + jitter));
      updateProgress(Math.round(progress));

      if (step >= progressSteps) {
        clearInterval(progressInterval);
      }
    }, progressInterval_);

    // Final submission
    solveTimeout = setTimeout(() => {
      clearInterval(progressInterval);
      updateProgress(100);
      updateStatus('submitted');

      // Determine success based on accuracy
      setTimeout(() => {
        const succeeded = Math.random() < profile.accuracy;
        updateStatus(succeeded ? 'correct' : 'incorrect');
      }, 800);
    }, solveTime);
  }

  function stop() {
    if (solveTimeout) clearTimeout(solveTimeout);
    if (progressInterval) clearInterval(progressInterval);
    updateStatus('idle');
    updateProgress(0);
  }

  function getProfile() {
    return { ...profile };
  }

  function getStatus() {
    return status;
  }

  function getProgress() {
    return currentProgress;
  }

  return {
    setCallbacks,
    startSolving,
    stop,
    getProfile,
    getStatus,
    getProgress,
  };
}

export { AI_PROFILES };
