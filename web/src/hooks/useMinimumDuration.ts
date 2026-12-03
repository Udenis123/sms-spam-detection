import { useEffect, useRef, useState } from "react";

/**
 * Holds `isActive` true for at least `minimumMs` after it turns on.
 *
 * A local English check answers in a few milliseconds, so the "analysing" state would
 * flash past unseen and the page would look like it had done nothing. The floor is for
 * the person reading it, not for the model.
 */
export function useMinimumDuration(isActive: boolean, minimumMs: number): boolean {
  const [isHeld, setIsHeld] = useState(isActive);
  const startedAt = useRef(0);

  useEffect(() => {
    if (isActive) {
      startedAt.current = Date.now();
      setIsHeld(true);
      return;
    }
    if (!isHeld) return;

    const remaining = minimumMs - (Date.now() - startedAt.current);
    if (remaining <= 0) {
      setIsHeld(false);
      return;
    }
    const timer = window.setTimeout(() => setIsHeld(false), remaining);
    return () => window.clearTimeout(timer);
  }, [isActive, isHeld, minimumMs]);

  return isHeld;
}
