"use client";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, m, useSpring, type MotionValue } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useDismiss } from "@/components/ui/use-dismiss";
import type { Heading } from "@/lib/headings";
import { cn } from "@/lib/utils";

const OPEN_WIDTH = 288;
const BAR_HEIGHT = 36;
/** Everything in the bar besides the title: padding, ring, chevron and gaps. */
const BAR_EXTRAS = 78;

const MORPH = { type: "spring", visualDuration: 0.32, bounce: 0.14 } as const;

const roll = {
  enter: (down: boolean) => ({ y: down ? 14 : -14, opacity: 0 }),
  rest: { y: 0, opacity: 1 },
  leave: (down: boolean) => ({ y: down ? -14 : 14, opacity: 0 }),
};

const list = {
  open: { transition: { staggerChildren: 0.03, delayChildren: 0.06 } },
  closed: {},
};

const row = {
  open: { opacity: 1, y: 0, transition: { type: "spring", visualDuration: 0.28, bounce: 0.1 } },
  closed: { opacity: 0, y: -6, transition: { duration: 0.12 } },
} as const;

export default function Pill({ headings, active, progress, onSelect }: {
  headings: Heading[];
  active: number;
  progress: MotionValue<number>;
  onSelect: (e: MouseEvent, index: number) => void;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState({ title: 0, list: 0 });
  const [move, setMove] = useState({ active, down: true });
  if (move.active !== active) setMove({ active, down: active > move.active });

  const ring = useSpring(progress, { stiffness: 220, damping: 34 });
  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, close, open);

  useEffect(() => {
    const title = titleRef.current;
    const items = listRef.current;
    if (!title || !items) return;
    const observer = new ResizeObserver(() =>
      setSize({ title: title.offsetWidth, list: items.offsetHeight }),
    );
    observer.observe(title);
    observer.observe(items);
    return () => observer.disconnect();
  }, []);

  const title = headings[active].title;
  const down = open || move.down;

  return (
    <m.div
      className="pointer-events-none fixed inset-x-0 top-4 z-30 flex justify-center lg:hidden"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ type: "spring", visualDuration: 0.35, bounce: 0.1 }}
    >
      {/* Sizes the bar to its title. */}
      <span ref={titleRef} aria-hidden className="invisible absolute text-[12px] font-medium whitespace-nowrap">
        {title}
      </span>

      <m.nav
        ref={rootRef}
        aria-label="On this page"
        className="pointer-events-auto relative overflow-hidden rounded-[18px] border border-foreground/20 bg-background shadow-lg shadow-black/40"
        initial={false}
        animate={{
          width: open ? OPEN_WIDTH : Math.min(size.title + BAR_EXTRAS, OPEN_WIDTH),
          height: open ? BAR_HEIGHT + size.list : BAR_HEIGHT,
        }}
        transition={size.title ? MORPH : { duration: 0 }}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Close contents" : `Contents, reading ${title}`}
          onClick={() => setOpen(!open)}
          className="flex h-8.5 w-full cursor-pointer items-center gap-2.5 rounded-[18px] px-3 text-left text-[12px] font-medium text-text-highlight focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-text-highlight/50"
        >
          <svg viewBox="0 0 16 16" className="size-3.5 shrink-0 -rotate-90" fill="none" strokeWidth="2" aria-hidden>
            <circle cx="8" cy="8" r="6.5" className="stroke-foreground/30" />
            <m.circle cx="8" cy="8" r="6.5" className="stroke-highlight" style={{ pathLength: ring }} />
          </svg>

          <span className="relative h-full min-w-0 flex-1">
            <AnimatePresence initial={false} custom={down}>
              <m.span
                key={open ? "contents" : active}
                custom={down}
                variants={roll}
                initial="enter"
                animate="rest"
                exit="leave"
                transition={{ type: "spring", visualDuration: 0.28, bounce: 0 }}
                className="absolute inset-0 truncate leading-8.5"
              >
                {open ? "On this page" : title}
              </m.span>
            </AnimatePresence>
          </span>

          <m.span animate={{ rotate: open ? 180 : 0 }} transition={MORPH} className="shrink-0 text-foreground" aria-hidden>
            <ChevronDown className="size-3.5" />
          </m.span>
        </button>

        <m.ol
          ref={listRef}
          inert={!open}
          variants={list}
          initial={false}
          animate={open ? "open" : "closed"}
          className="absolute top-8.5 left-0 px-1.5 pb-1.5"
          style={{ width: OPEN_WIDTH - 2 }}
        >
          {headings.map((heading, i) => (
            <m.li key={heading.id} variants={row}>
              <a
                href={`#${heading.id}`}
                aria-current={i === active ? "location" : undefined}
                onClick={(e) => {
                  onSelect(e, i);
                  close();
                }}
                className={cn(
                  "block rounded-xl px-3 py-2 text-[13px] leading-snug transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/50",
                  i === active
                    ? "bg-text-highlight/8 text-text-highlight"
                    : "text-text-highlight/70 hover:bg-text-highlight/4 hover:text-text-highlight",
                )}
              >
                {heading.title}
              </a>
            </m.li>
          ))}
        </m.ol>
      </m.nav>
    </m.div>
  );
}
