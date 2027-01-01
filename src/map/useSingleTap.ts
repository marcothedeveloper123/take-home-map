import { useCallback, useRef } from "react";

/** How long after a tap the reader may still be tapping twice. */
const WAIT = 300;

/** A tap that counts only once it can no longer be the first of two, and the way to forget it. */
export function useSingleTap(act: ((code: string) => void) | undefined) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(act);
  latest.current = act;
  const forget = useCallback(() => clearTimeout(timer.current), []);
  const soon = useCallback((code: string) => {
    forget();
    timer.current = setTimeout(() => latest.current?.(code), WAIT);
  }, [forget]);
  return [soon, forget] as const;
}
