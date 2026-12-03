import { useEffect, useState } from "react";

interface CountUpOptions {
  steps?: number;
  stepMs?: number;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useCountUp(target: number, { steps = 8, stepMs = 60 }: CountUpOptions = {}): number {
  const [step, setStep] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [isReduced] = useState(prefersReducedMotion);
  const isCounting = !isReduced && !isDone;

  useEffect(() => {
    if (!isCounting) return;
    const timer = setInterval(() => setStep((current) => current + 1), stepMs);
    return () => clearInterval(timer);
  }, [isCounting, stepMs]);

  useEffect(() => {
    if (step >= steps) setIsDone(true);
  }, [step, steps]);

  if (!isCounting) return target;
  return Math.round((target * step) / steps);
}
