import { useEffect, useRef, useState } from "react";

interface CircularTimerProps {
  duration: number;
  onTimeUp: () => void;
  isPaused?: boolean;
}

const R = 18;
const CIRCUMFERENCE = 2 * Math.PI * R;

export function CircularTimer({ duration, onTimeUp, isPaused = false }: CircularTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const onTimeUpRef = useRef(onTimeUp);
  onTimeUpRef.current = onTimeUp;

  useEffect(() => {
    if (isPaused || timeLeft <= 0) return;
    const id = setTimeout(() => {
      const left = Math.max(0, timeLeft - 0.25);
      setTimeLeft(left);
      if (left === 0) onTimeUpRef.current();
    }, 250);
    return () => clearTimeout(id);
  }, [isPaused, timeLeft]);

  const urgent = timeLeft <= 5;
  const offset = CIRCUMFERENCE * (1 - timeLeft / duration);

  return (
    <div className="relative w-11 h-11" data-testid="timer-circular" aria-label={`${Math.ceil(timeLeft)} segundos`}>
      <svg viewBox="0 0 44 44" className="-rotate-90 w-full h-full">
        <circle cx="22" cy="22" r={R} stroke="currentColor" strokeWidth="4" fill="none" className="text-muted" />
        <circle
          cx="22"
          cy="22"
          r={R}
          stroke="currentColor"
          strokeWidth="4"
          fill="none"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`transition-[stroke-dashoffset] duration-200 ${urgent ? "text-destructive" : "text-primary"}`}
        />
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center text-sm font-bold ${urgent ? "text-destructive" : "text-foreground"}`}
        data-testid="text-timer-value"
      >
        {Math.ceil(timeLeft)}
      </span>
    </div>
  );
}
