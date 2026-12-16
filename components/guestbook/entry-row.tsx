import { DRAWING_SIZE, decodeDrawing, drawingPath } from "@/lib/guestbook/drawing";
import type { GuestbookEntry } from "@/types/guestbook";
import { cn } from "@/lib/utils";

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });

/** The first whole character, keeping combined emoji in one piece. */
const initial = (name: string) =>
  [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(name)][0].segment.toUpperCase();

export default function EntryRow({ entry, waiting = false, last = false }: { entry: GuestbookEntry; waiting?: boolean; last?: boolean }) {
  return (
    <div className={cn("flex items-start gap-3 border-b py-4", last ? "border-transparent" : "border-foreground/10")}>
      <div className="flex size-12 shrink-0 items-center justify-center rounded border border-foreground/20 bg-foreground/5 text-text-highlight">
        {entry.drawing ? (
          <svg viewBox={`0 0 ${DRAWING_SIZE} ${DRAWING_SIZE}`} className="size-10" role="img" aria-label={`Drawing by ${entry.name}`}>
            <path d={drawingPath(decodeDrawing(entry.drawing))} fill="currentColor" />
          </svg>
        ) : (
          <span aria-hidden className="font-serif text-[22px] leading-none">
            {initial(entry.name)}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="min-w-0 truncate text-[13px] leading-tight font-medium text-text-highlight">{entry.name}</h3>
          <p className="shrink-0 text-[11px] leading-tight tabular-nums text-foreground/70">
            {waiting ? "Waiting for approval" : <time dateTime={entry.createdAt}>{DATE.format(new Date(entry.createdAt))}</time>}
          </p>
        </div>
        {entry.message && (
          <p className="mt-1 text-[12px] leading-relaxed text-pretty wrap-anywhere text-foreground/85">{entry.message}</p>
        )}
      </div>
    </div>
  );
}
