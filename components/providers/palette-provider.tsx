"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  DEFAULT_PALETTE,
  PALETTES,
  PALETTE_STORAGE_KEY,
  isPaletteName,
  paletteVars,
  type PaletteName,
} from "@/lib/palettes";

/** A little longer than the colour transition on `html`. */
const FADE_MS = 450;

const listeners = new Set<() => void>();
let saved: PaletteName | null = null;

function readSaved(): PaletteName {
  if (saved) return saved;
  try {
    const stored = localStorage.getItem(PALETTE_STORAGE_KEY);
    if (isPaletteName(stored)) saved = stored;
  } catch {}
  return (saved ??= DEFAULT_PALETTE);
}

function save(next: PaletteName) {
  saved = next;
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, next);
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  // Keeps other open tabs on the same theme.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== PALETTE_STORAGE_KEY && e.key !== null) return;
    saved = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const never = () => () => {};

function paintBrowserChrome(color: string) {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.append(meta);
  }
  meta.content = color;
}

type PaletteContextValue = {
  /** The chosen theme. */
  name: PaletteName;
  /** The theme on screen: the previewed one, or else the chosen one. */
  shown: PaletteName;
  palette: (typeof PALETTES)[PaletteName];
  ready: boolean;
  setPalette: (name: PaletteName) => void;
  previewPalette: (name: PaletteName | null) => void;
};

const PaletteContext = createContext<PaletteContextValue>({
  name: DEFAULT_PALETTE,
  shown: DEFAULT_PALETTE,
  palette: PALETTES[DEFAULT_PALETTE],
  ready: false,
  setPalette: () => {},
  previewPalette: () => {},
});

export function usePalette() {
  return useContext(PaletteContext);
}

export default function PaletteProvider({ children }: { children: ReactNode }) {
  const name = useSyncExternalStore(subscribe, readSaved, () => DEFAULT_PALETTE);
  const ready = useSyncExternalStore(never, () => true, () => false);
  const [preview, previewPalette] = useState<PaletteName | null>(null);
  const applied = useRef<PaletteName | null>(null);
  const shown = preview ?? name;

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    const first = applied.current === null;
    applied.current = shown;

    if (!first) root.dataset.themeFading = "";
    for (const [key, value] of Object.entries(paletteVars(PALETTES[shown]))) {
      root.style.setProperty(key, value);
    }
    paintBrowserChrome(PALETTES[shown].background);

    const timer = setTimeout(() => delete root.dataset.themeFading, FADE_MS);
    return () => clearTimeout(timer);
  }, [shown, ready]);

  const setPalette = useCallback((next: PaletteName) => {
    save(next);
    previewPalette(null);
  }, []);

  const value = useMemo(
    () => ({ name, shown, palette: PALETTES[shown], ready, setPalette, previewPalette }),
    [name, shown, ready, setPalette],
  );

  return <PaletteContext.Provider value={value}>{children}</PaletteContext.Provider>;
}
