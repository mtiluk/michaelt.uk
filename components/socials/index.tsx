"use client";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m, MotionConfig } from "motion/react";
import { useSound } from "@/lib/audio";
import SocialCard from "./card";
import { useGraceClose } from "@/components/ui/use-grace-close";
import { cn } from "@/lib/utils";
import { REGISTRY } from "./registry";
import type { Social, SocialsLiveData } from "@/types/socials";
import { useSocialsLive } from "./use-socials-live";

const DURATION = 300;
const EASE = "cubic-bezier(0.33, 1, 0.68, 1)";
const TRAVEL = 200;
/** How far the icon row sits inside the contact box, so popups can line up with the box edge. */
const ROW_INSET = 8;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const content = {
  enter: (direction: number) => ({ opacity: 0, x: TRAVEL * direction, filter: "blur(2px)" }),
  center: { opacity: 1, x: 0, filter: "blur(0px)" },
  exit: (direction: number) => ({ opacity: 0, x: TRAVEL * -direction, filter: "blur(2px)" }),
};

export default function SocialLinks({ socials }: { socials: Social[] }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [renderId, setRenderId] = useState(0);
  const [box, setBox] = useState({ left: 0, width: 0, height: 0, animated: false });

  const instant = useRef(true);
  const previous = useRef(0);
  const pendingLeft = useRef(0);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const play = useSound("hover");
  const { live, load: loadLive } = useSocialsLive();
  const grace = useGraceClose(useCallback(() => setOpen(false), []));

  function show(node: HTMLAnchorElement, next: number) {
    loadLive();
    if (open && next === previous.current) return;
    instant.current = !open;
    pendingLeft.current = node.offsetLeft + node.offsetWidth / 2;

    setDirection(instant.current ? 0 : Math.sign(next - previous.current));
    previous.current = next;
    setIndex(next);
    setRenderId((id) => id + 1);
    setOpen(true);
  }

  useIsomorphicLayoutEffect(() => {
    const node = contentRef.current;
    if (!node) return;

    const width = node.offsetWidth;
    const height = node.offsetHeight;
    if (!width || !height) return;

    setBox({ left: Math.max(pendingLeft.current, width / 2 - ROW_INSET), width, height, animated: !instant.current });
    instant.current = false;
  }, [renderId, live]);

  const base = socials[index];
  const active = useMemo(
    () => (base ? ({ ...base, ...live[base.platform as keyof SocialsLiveData] } as Social) : undefined),
    [base, live],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative flex"
        onMouseEnter={grace.cancel}
        onMouseLeave={grace.schedule}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
        }}
      >
        {socials.map((social, i) => {
          const { icon: Icon, size, label } = REGISTRY[social.platform];
          return (
            <Link
              key={social.platform}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label}: @${social.handle}`}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                play();
                show(e.currentTarget, i);
              }}
              onFocus={(e) => show(e.currentTarget, i)}
              className={cn(
                "relative z-10 flex h-5.5 w-7.5 items-center justify-center rounded-md transition-colors duration-200 hover:text-text-highlight focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/50",
                open && index === i ? "text-text-highlight" : "text-foreground",
              )}
            >
              <Icon className={cn("block shrink-0", size)} />
            </Link>
          );
        })}

        {active && (
          <div
            aria-hidden={!open}
            style={{
              left: box.left,
              width: box.width || "auto",
              height: box.height || "auto",
              translate: "-50% 0",
              opacity: open ? 1 : 0,
              pointerEvents: open ? "auto" : "none",
              transitionProperty: box.animated ? "opacity, left, width, height" : "opacity",
              transitionDuration: `${DURATION}ms`,
              transitionTimingFunction: EASE,
            }}
            className="absolute bottom-[calc(100%+0.5rem)] z-30 overflow-hidden rounded-xl border border-foreground/15 bg-background shadow-2xl shadow-black/40"
          >
            <AnimatePresence custom={direction} initial={false}>
              <m.div
                key={renderId}
                ref={(node) => {
                  if (node) contentRef.current = node;
                }}
                custom={direction}
                variants={content}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: DURATION / 1000, ease: [0.33, 1, 0.68, 1] }}
                className="absolute bottom-0 left-0"
              >
                <SocialCard social={active} />
              </m.div>
            </AnimatePresence>
          </div>
        )}

        <div className="absolute inset-0 -top-2" />
      </div>
    </MotionConfig>
  );
}
