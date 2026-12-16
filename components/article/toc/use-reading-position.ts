"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionValue, useReducedMotion } from "motion/react";
import type { Heading } from "@/lib/headings";

/** Tracks the section being read, how far through the article we are, and jumps to sections. */
export function useReadingPosition(headings: Heading[]) {
  const [active, setActive] = useState(0);
  const [reading, setReading] = useState(false);
  const progress = useMotionValue(0);
  const reducedMotion = useReducedMotion();
  // A clicked section stays active until the reader scrolls for themselves.
  const jumped = useRef(false);

  useEffect(() => {
    const article = document.querySelector("article");
    if (!article) return;

    const update = () => {
      const view = window.innerHeight;
      const { top, bottom, height } = article.getBoundingClientRect();
      setReading(top < 48 && bottom > 96);
      progress.set(height > view ? Math.min(Math.max(-top / (height - view), 0), 1) : 1);
      if (jumped.current) return;

      // The reading line sits a quarter of the way down, then sinks to the bottom
      // over the last screen, so short closing sections still get their turn.
      const left = document.body.getBoundingClientRect().bottom - view;
      const line = Math.max(view * 0.25, view - left);
      const next = headings.findLastIndex(({ id }) => {
        const heading = document.getElementById(id);
        return heading !== null && heading.getBoundingClientRect().top <= line;
      });
      setActive(Math.max(next, 0));
    };
    const release = () => {
      jumped.current = false;
    };

    const frame = requestAnimationFrame(update);
    const resize = new ResizeObserver(update);
    resize.observe(article);
    window.addEventListener("scroll", update, { passive: true });
    const releases = ["wheel", "touchmove", "keydown", "pointerdown"];
    releases.forEach((type) => window.addEventListener(type, release, { passive: true }));
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", update);
      releases.forEach((type) => window.removeEventListener(type, release));
    };
  }, [headings, progress]);

  const jumpTo = useCallback(
    (index: number) => {
      const { id } = headings[index];
      jumped.current = true;
      setActive(index);
      document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      window.history.replaceState(null, "", `#${id}`);
    },
    [headings, reducedMotion],
  );

  return { active, reading, progress, jumpTo };
}
