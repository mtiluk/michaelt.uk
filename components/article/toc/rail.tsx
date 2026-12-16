"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { m } from "motion/react";
import type { Heading } from "@/lib/headings";
import { cn } from "@/lib/utils";

type Edges = { top: number; bottom: number };

const LEAD = { type: "spring", stiffness: 520, damping: 42 } as const;
const TRAIL = { type: "spring", stiffness: 190, damping: 27 } as const;

export default function Rail({ headings, active, onSelect }: {
  headings: Heading[];
  active: number;
  onSelect: (e: MouseEvent, index: number) => void;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const [edges, setEdges] = useState<Edges[]>([]);
  const [move, setMove] = useState({ active, down: true });
  if (move.active !== active) setMove({ active, down: active > move.active });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(() =>
      setEdges(
        Array.from(list.children, (item) => {
          const { offsetTop, offsetHeight } = item as HTMLElement;
          return { top: offsetTop, bottom: list.offsetHeight - offsetTop - offsetHeight };
        }),
      ),
    );
    observer.observe(list);
    return () => observer.disconnect();
  }, [headings]);

  const marker = edges[active];

  return (
    <div className="absolute inset-y-0 right-full mr-10 hidden w-44 lg:block">
      <nav aria-label="On this page" className="sticky top-20">
        <div className="relative">
          <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-foreground/20" />
          {marker && (
            // The leading edge arrives first and the trailing edge catches up.
            <m.span
              aria-hidden
              className="absolute left-0 w-px bg-highlight"
              initial={false}
              animate={marker}
              transition={{ top: move.down ? TRAIL : LEAD, bottom: move.down ? LEAD : TRAIL }}
            />
          )}

          <ol ref={listRef} className="relative">
            {headings.map(({ id, title, level }, i) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={i === active ? "location" : undefined}
                  onClick={(e) => onSelect(e, i)}
                  className={cn(
                    "block rounded-r py-1.5 pl-4 text-[12px] leading-snug text-balance transition-colors duration-300 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/50",
                    level === 3 && headings.some((heading) => heading.level === 2) && "pl-7",
                    i === active ? "text-text-highlight" : "text-foreground hover:text-text-highlight",
                  )}
                >
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>
    </div>
  );
}
