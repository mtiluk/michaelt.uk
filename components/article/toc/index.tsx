"use client";
import type { MouseEvent } from "react";
import { AnimatePresence, MotionConfig } from "motion/react";
import { useSound } from "@/lib/audio";
import type { Heading } from "@/lib/headings";
import Pill from "./pill";
import Rail from "./rail";
import { useReadingPosition } from "./use-reading-position";

/** Table of contents: a rail beside the article, or a pill where there's no room for one. */
export default function TableOfContents({ headings }: { headings: Heading[] }) {
  const { active, reading, progress, jumpTo } = useReadingPosition(headings);
  const playSelect = useSound("select");

  if (headings.length < 2) return null;

  function onSelect(e: MouseEvent, index: number) {
    // Leave "open in new tab" and friends to the browser.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    playSelect();
    jumpTo(index);
  }

  return (
    <MotionConfig reducedMotion="user">
      <Rail headings={headings} active={active} onSelect={onSelect} />
      <AnimatePresence>
        {reading && <Pill headings={headings} active={active} progress={progress} onSelect={onSelect} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
