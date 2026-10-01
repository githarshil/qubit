/**
 * Circuit Duel — AI Opponent Service
 * 
 * Simulates a believable, animated quantum AI opponent with multiple difficulty tiers.
 * Provides granular progress steps matching the arena HUD checklist:
 * 1. Analyzing target state...
 * 2. Planning circuit...
 * 3. Placing gates...
 * 4. Simulating...
 */

export const AI_PROFILES = {
  apprentice: {
    id: 'apprentice',
    name: 'Qubit Apprentice',
    title: 'QUANTUM APPRENTICE',
    roleTag: 'QUANTUM AI',
    minSolveTime: 28000,
    maxSolveTime: 55000,
    accuracy: 0.62,
    badgeColor: '#ec4899',
    description: 'A newly compiled quantum model learning gate synthesis.',
  },
  researcher: {
    id: 'researcher',
    name: 'Dr. Entangle',
    title: 'QUANTUM RESEARCHER',
    roleTag: 'NEURAL AI',
    minSolveTime: 18000,
    maxSolveTime: 38000,
    accuracy: 0.80,
    badgeColor: '#a855f7',
    description: 'Methodical optimizer trained on Bell state synthesis.',
  },
  master: {
    id: 'master',
    name: 'Prof. Superposition',
    title: 'QUANTUM MASTER',
    roleTag: 'QUANTUM ARCHITECT',
    minSolveTime: 9000,
    maxSolveTime: 22000,
    accuracy: 0.94,
    badgeColor: '#f43f5e',
    description: 'Near-instantaneous unitary decomposition engine.',
  },
};

export const AI_STEPS = [
  { id: 'analyzing', label: 'Analyzing target state...' },
  { id: 'planning', label: 'Planning circuit...' },
  { id: 'placing', label: 'Placing gates...' },
  { id: 'simulating', label: 'Simulating...' },
];

export function createAIOpponentSession(difficulty = 'apprentice') {
  const profile = AI_PROFILES[difficulty] || AI_PROFILES.apprentice;

  let progressInterval = null;
  let statusTimeout = null;
  let solveTimeout = null;
  let currentProgress = 0;
  let currentStep = 0; // 0 to 3
  let status = 'idle'; // 'idle' | 'analyzing' | 'planning' | 'building' | 'simulating' | 'submitted' | 'solved' | 'failed'
  let isCorrect = false;

  let onStateUpdate = null;

  const totalTime = profile.minSolveTime + Math.random() * (profile.maxSolveTime - profile.minSolveTime);

  function notify() {
    if (onStateUpdate) {
      onStateUpdate({
        status,
        currentStep,
        progress: currentProgress,
        profile,
        isCorrect,
      });
    }
  }

  function start() {
    stop();
    status = 'analyzing';
    currentStep = 0;
    currentProgress = 0;
    notify();

    // Timeline for steps based on total solve time
    const stepTimes = [
      totalTime * 0.18,  // Analyzing -> Planning
      totalTime * 0.42,  // Planning -> Placing
      totalTime * 0.78,  // Placing -> Simulating
      totalTime,         // Simulating -> Submitted
    ];

    // Smooth progress tick
    const updateFreqMs = 250;
    const startTime = Date.now();

    progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const rawPct = Math.min(96, (elapsed / totalTime) * 100);
      const jitter = (Math.random() - 0.5) * 3;
      currentProgress = Math.max(0, Math.min(98, Math.round(rawPct + jitter)));

      if (elapsed >= stepTimes[2]) {
        currentStep = 3;
        status = 'simulating';
      } else if (elapsed >= stepTimes[1]) {
        currentStep = 2;
        status = 'building';
      } else if (elapsed >= stepTimes[0]) {
        currentStep = 1;
        status = 'planning';
      } else {
        currentStep = 0;
        status = 'analyzing';
      }

      notify();
    }, updateFreqMs);

    // Final finish event
    solveTimeout = setTimeout(() => {
      clearInterval(progressInterval);
      currentProgress = 100;
      currentStep = 4;
      status = 'submitted';
      notify();

      // Check whether AI succeeded
      setTimeout(() => {
        isCorrect = Math.random() < profile.accuracy;
        status = isCorrect ? 'solved' : 'failed';
        notify();
      }, 700);
    }, totalTime);
  }

  function stop() {
    if (progressInterval) clearInterval(progressInterval);
    if (statusTimeout) clearTimeout(statusTimeout);
    if (solveTimeout) clearTimeout(solveTimeout);
    progressInterval = null;
    statusTimeout = null;
    solveTimeout = null;
  }

  return {
    start,
    stop,
    subscribe(cb) {
      onStateUpdate = cb;
      notify();
      return () => { onStateUpdate = null; };
    },
    getProfile() {
      return profile;
    },
    getStatus() {
      return status;
    },
    isSolved() {
      return status === 'solved';
    }
  };
}
