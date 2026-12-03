import { useEffect, useRef, useState } from "react";

const IDLE_DELAY_MS = 900;

/**
 * True while `value` keeps changing, false once it has been still for `idleDelayMs`.
 *
 * Built on setTimeout rather than requestAnimationFrame so it keeps working in a
 * backgrounded tab, where rAF is throttled to a stop.
 */
export function useIsTyping(value: string, idleDelayMs: number = IDLE_DELAY_MS): boolean {
  const [isTyping, setIsTyping] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setIsTyping(true);
    const timer = window.setTimeout(() => setIsTyping(false), idleDelayMs);
    return () => window.clearTimeout(timer);
  }, [value, idleDelayMs]);

  return isTyping;
}
