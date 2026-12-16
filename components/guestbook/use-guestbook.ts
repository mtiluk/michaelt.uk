"use client";
import { useCallback, useEffect, useState } from "react";
import type { GuestbookEntry } from "@/types/guestbook";

export type Guestbook = {
  /** Null until they have loaded. */
  entries: GuestbookEntry[] | null;
  failed: boolean;
  /** What this visitor has signed since opening the page. */
  mine: GuestbookEntry[];
  addMine: (entry: GuestbookEntry) => void;
};

/** Loads the entries in the browser unless the page already came with them. */
export function useGuestbook(initial: GuestbookEntry[] | null = null): Guestbook {
  const [entries, setEntries] = useState(initial);
  const [failed, setFailed] = useState(false);
  const [mine, setMine] = useState<GuestbookEntry[]>([]);

  useEffect(() => {
    if (initial) return;
    const controller = new AbortController();
    fetch("/api/guestbook", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`${res.status}`))))
      .then(setEntries)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [initial]);

  const addMine = useCallback((entry: GuestbookEntry) => setMine((all) => [entry, ...all]), []);

  return { entries, failed, mine, addMine };
}
