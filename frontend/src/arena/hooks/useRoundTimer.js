import { useState, useEffect, useRef, useCallback } from 'react';

export function useRoundTimer(initialSeconds = 90, onTimeUp, isActive = false) {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [totalTime, setTotalTime] = useState(initialSeconds);
  const onTimeUpRef = useRef(onTimeUp);

  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  const reset = useCallback((seconds) => {
    setTimeLeft(seconds);
    setTotalTime(seconds);
  }, []);

  useEffect(() => {
    if (!isActive || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          if (onTimeUpRef.current) onTimeUpRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const pct = Math.max(0, Math.min(100, (timeLeft / (totalTime || 1)) * 100));
  const isUrgent = timeLeft <= 15;
  const isWarning = timeLeft > 15 && timeLeft <= 30;

  return {
    timeLeft,
    totalTime,
    pct,
    isUrgent,
    isWarning,
    reset,
  };
}
