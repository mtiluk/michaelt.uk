import { useCallback, useEffect, useRef } from "react";

const GRACE_MS = 180;

/** Closes a hover popup a moment after the pointer leaves, so it survives the trip from trigger to popup. */
export function useGraceClose(close: () => void) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancel = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const schedule = useCallback(() => {
    cancel();
    timer.current = setTimeout(close, GRACE_MS);
  }, [cancel, close]);

  useEffect(() => cancel, [cancel]);

  return { schedule, cancel };
}
