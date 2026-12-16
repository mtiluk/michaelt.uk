"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { AnimatePresence, m, MotionConfig } from "motion/react";
import { usePalette } from "@/components/providers/palette-provider";
import { useDismiss } from "@/components/ui/use-dismiss";
import { play } from "@/lib/audio";
import { PALETTES, PALETTE_ORDER, type PaletteName } from "@/lib/palettes";

const SLOT = 24;
const LEAVE_MS = 250;
/** How long the picker stays up after a tap or the shortcut. */
const LINGER_MS = 1400;
/** Long enough that sweeping across the dots doesn't flash every theme. */
const PREVIEW_MS = 90;
/** The dots slide as the picker opens, so a click this soon was aimed at the closed one. */
const SETTLE_MS = 300;

const MORPH = { type: "spring", visualDuration: 0.3, bounce: 0.12 } as const;

const roll = {
  enter: (forward: boolean) => ({ y: forward ? 10 : -10, opacity: 0 }),
  rest: { y: 0, opacity: 1 },
  leave: (forward: boolean) => ({ y: forward ? -10 : 10, opacity: 0 }),
};

const never = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

function step(from: PaletteName, by: number) {
  const count = PALETTE_ORDER.length;
  return PALETTE_ORDER[(PALETTE_ORDER.indexOf(from) + by + count) % count];
}

export default function PreferencesBar() {
  const { name, shown, ready, setPalette, previewPalette } = usePalette();
  const apple = useSyncExternalStore(never, isApple, () => false);
  const rootRef = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const previewTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const aimed = useRef<PaletteName | null>(null);
  const openedAt = useRef(0);
  const [open, setOpen] = useState(false);

  const index = PALETTE_ORDER.indexOf(name);
  const shownIndex = PALETTE_ORDER.indexOf(shown);
  const [move, setMove] = useState({ index: shownIndex, forward: true });
  if (move.index !== shownIndex) setMove({ index: shownIndex, forward: shownIndex > move.index });

  const close = useCallback(() => {
    clearTimeout(closeTimer.current);
    clearTimeout(previewTimer.current);
    aimed.current = null;
    previewPalette(null);
    setOpen(false);
  }, [previewPalette]);

  const show = useCallback((lingerMs?: number) => {
    clearTimeout(closeTimer.current);
    setOpen(true);
    if (lingerMs) closeTimer.current = setTimeout(close, lingerMs);
  }, [close]);

  useDismiss(rootRef, close, open);

  useEffect(() => () => {
    clearTimeout(closeTimer.current);
    clearTimeout(previewTimer.current);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "b") return;
      e.preventDefault();
      clearTimeout(previewTimer.current);
      setPalette(step(name, 1));
      show(hovered.current ? undefined : LINGER_MS);
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [name, setPalette, show]);

  function choose(key: PaletteName) {
    clearTimeout(previewTimer.current);
    if (key !== name) play("select");
    setPalette(key);
  }

  function onArrow(e: KeyboardEvent) {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = step(name, by);
    choose(next);
    show();
    rootRef.current?.querySelector<HTMLElement>(`[data-theme="${next}"]`)?.focus();
  }

  // The saved theme is only known in the browser; waiting avoids naming the wrong one first.
  if (!ready) return null;

  return (
    <MotionConfig reducedMotion="user">
      <m.div
        ref={rootRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="fixed right-4 bottom-4 z-40 sm:right-8 sm:bottom-6"
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          hovered.current = true;
          if (!open) openedAt.current = e.timeStamp;
          show();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          hovered.current = false;
          clearTimeout(previewTimer.current);
          clearTimeout(closeTimer.current);
          closeTimer.current = setTimeout(close, LEAVE_MS);
        }}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) show();
        }}
        onBlur={(e) => {
          if (!hovered.current && !e.currentTarget.contains(e.relatedTarget)) close();
        }}
      >
        <m.kbd
          aria-hidden
          initial={false}
          animate={{ opacity: open ? 1 : 0, x: open ? 0 : 6 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none absolute inset-y-0 right-full mr-3 hidden items-center font-sans text-[11px] whitespace-nowrap text-foreground sm:flex"
        >
          {apple ? "⌘B" : "Ctrl B"}
        </m.kbd>

        <div
          onClick={() => {
            if (!open) show(LINGER_MS * 2);
          }}
          className="flex h-8 cursor-pointer items-center rounded-full border border-foreground/15 bg-background pr-1 pl-3 text-[11px] font-medium text-text-highlight shadow-lg shadow-black/30"
        >
          <span aria-hidden className="relative mr-1 grid h-full overflow-hidden">
            {/* Every label sits in the same cell, so the widest one sets the width. */}
            {PALETTE_ORDER.map((key) => (
              <span key={key} className="invisible col-start-1 row-start-1">{PALETTES[key].label}</span>
            ))}
            <AnimatePresence initial={false} custom={move.forward}>
              <m.span
                key={shown}
                custom={move.forward}
                variants={roll}
                initial="enter"
                animate="rest"
                exit="leave"
                transition={{ type: "spring", visualDuration: 0.25, bounce: 0 }}
                className="absolute inset-0 text-right leading-7.5"
              >
                {PALETTES[shown].label}
              </m.span>
            </AnimatePresence>
          </span>

          <div role="radiogroup" aria-label="Theme" onKeyDown={onArrow} className="relative flex">
            <m.span
              aria-hidden
              initial={false}
              animate={{ x: open ? index * SLOT : 0, opacity: open ? 1 : 0 }}
              transition={MORPH}
              className="pointer-events-none absolute top-1 left-1 size-4 rounded-full border border-text-highlight/70"
            />
            {PALETTE_ORDER.map((key) => {
              const visible = open || key === name;
              return (
                <m.button
                  key={key}
                  type="button"
                  role="radio"
                  data-theme={key}
                  aria-checked={key === name}
                  aria-label={PALETTES[key].label}
                  tabIndex={key === name ? 0 : -1}
                  initial={false}
                  animate={{ width: visible ? SLOT : 0, opacity: visible ? 1 : 0, scale: visible ? 1 : 0.4 }}
                  transition={MORPH}
                  // Needs real movement: a dot sliding under a still cursor isn't a choice.
                  onPointerMove={(e) => {
                    if (e.pointerType !== "mouse" || aimed.current === key) return;
                    if (!e.movementX && !e.movementY) return;
                    if (e.timeStamp - openedAt.current < SETTLE_MS) return;
                    aimed.current = key;
                    clearTimeout(previewTimer.current);
                    previewTimer.current = setTimeout(() => previewPalette(key), PREVIEW_MS);
                  }}
                  onClick={(e) => {
                    if (!open || e.timeStamp - openedAt.current < SETTLE_MS) return;
                    choose(key);
                    if (!hovered.current) show(LINGER_MS);
                  }}
                  className="flex h-6 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/60"
                >
                  <span
                    style={{ backgroundColor: PALETTES[key].highlight }}
                    className="size-2.5 shrink-0 rounded-full"
                  />
                </m.button>
              );
            })}
          </div>
        </div>
      </m.div>
    </MotionConfig>
  );
}
