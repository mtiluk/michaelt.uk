"use client";
import DrawingImage from "@/components/guestbook/drawing-image";
import Tooltip from "@/components/ui/tooltip";
import { DRAWING_SIZE } from "@/lib/guestbook/drawing";
import { cn } from "@/lib/utils";
import type { GuestbookEntry } from "@/types/guestbook";

const SHOWN = 4;

type LatestDrawingsProps = {
  /** Newest first, or null until they have loaded. */
  entries: GuestbookEntry[] | null;
  onOpen: () => void;
  className?: string;
};

/** The newest guestbook drawings. Nothing shows until there is at least one. */
export default function LatestDrawings({ entries, onOpen, className }: LatestDrawingsProps) {
  const drawn = entries?.filter((entry) => entry.drawing).slice(0, SHOWN) ?? [];
  if (drawn.length === 0) return null;

  return (
    <div role="group" aria-label="Latest guestbook drawings" className={cn("flex gap-1.5 motion-safe:animate-[page-in_400ms_ease-out]", className)}>
      {drawn.map((entry) => (
        <Tooltip key={entry.id} content={`Drawn by ${entry.name}`}>
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Drawing by ${entry.name}. Open the guestbook`}
            className="flex size-9 cursor-pointer items-center justify-center rounded-lg bg-text-highlight/4 transition-colors hover:bg-text-highlight/10 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/50"
          >
            <svg viewBox={`0 0 ${DRAWING_SIZE} ${DRAWING_SIZE}`} className="size-7" aria-hidden>
              <DrawingImage drawing={entry.drawing!} />
            </svg>
          </button>
        </Tooltip>
      ))}
    </div>
  );
}
