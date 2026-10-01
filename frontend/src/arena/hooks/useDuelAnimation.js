import { useState, useEffect, useRef } from 'react';

/**
 * Coordinates the 7-phase VS Introduction animation sequence
 * Respects prefers-reduced-motion.
 */
export function useDuelAnimation(isActive = false) {
  const [phase, setPhase] = useState(0); // 0 to 7
  const timersRef = useRef([]);

  useEffect(() => {
    // Clear any pending timers
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    if (!isActive) {
      setPhase(0);
      return;
    }

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setPhase(7);
      return;
    }

    // 7-phase choreographed sequence
    const schedule = [
      { step: 1, delay: 100 },   // Phase 1: Background fades in
      { step: 2, delay: 350 },   // Phase 2: Player enters from left
      { step: 3, delay: 700 },   // Phase 3: Opponent enters from right
      { step: 4, delay: 1050 },  // Phase 4: Idle floating begins
      { step: 5, delay: 1400 },  // Phase 5: VS badge scales 0.7 -> 1.15 -> 1.0 with impact ring
      { step: 6, delay: 1750 },  // Phase 6: Quantum particles burst outward
      { step: 7, delay: 2100 },  // Phase 7: "TAP TO START" appears
    ];

    schedule.forEach(({ step, delay }) => {
      const t = setTimeout(() => {
        setPhase(step);
      }, delay);
      timersRef.current.push(t);
    });

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [isActive]);

  return {
    phase,
    isReadyToStart: phase >= 7,
  };
}
