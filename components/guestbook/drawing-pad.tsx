"use client";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";
import { DRAWING_SIZE, drawLine, drawingPath, isBlank, isFilled, type Drawing } from "@/lib/guestbook/drawing";

type Cell = [number, number];

const MOVES: Record<string, Cell> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const clamp = (n: number) => Math.min(Math.max(n, 0), DRAWING_SIZE - 1);

type DrawingPadProps = {
  drawing: Drawing;
  /** Called when a stroke starts, before it changes anything. */
  onStroke: () => void;
  onChange: (drawing: Drawing) => void;
};

export default function DrawingPad({ drawing, onStroke, onChange }: DrawingPadProps) {
  // The stroke works on its own copy, because several moves can arrive between two renders.
  const stroke = useRef<{ drawing: Drawing; at: Cell; fill: boolean } | null>(null);
  const [cursor, setCursor] = useState<Cell>([0, 0]);
  const [typing, setTyping] = useState(false);

  function cellAt(e: { clientX: number; clientY: number }, pad: Element): Cell {
    const box = pad.getBoundingClientRect();
    return [
      Math.floor(((e.clientX - box.left) / box.width) * DRAWING_SIZE),
      Math.floor(((e.clientY - box.top) / box.height) * DRAWING_SIZE),
    ];
  }

  function onPointerDown(e: PointerEvent<SVGSVGElement>) {
    if (e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x, y] = cellAt(e, e.currentTarget).map(clamp) as Cell;
    // Starting on a filled cell rubs out instead.
    const fill = !isFilled(drawing, x, y);
    const next = drawLine(drawing, [x, y], [x, y], fill);
    stroke.current = { drawing: next, at: [x, y], fill };
    setTyping(false);
    onStroke();
    onChange(next);
  }

  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    const current = stroke.current;
    if (!current || !e.isPrimary) return;
    const to = cellAt(e, e.currentTarget);
    if (to[0] === current.at[0] && to[1] === current.at[1]) return;
    current.drawing = drawLine(current.drawing, current.at, to, current.fill);
    current.at = to;
    onChange(current.drawing);
  }

  function onKeyDown(e: KeyboardEvent) {
    const move = MOVES[e.key];
    if (move) {
      e.preventDefault();
      setTyping(true);
      setCursor(([x, y]) => [clamp(x + move[0]), clamp(y + move[1])]);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setTyping(true);
      onStroke();
      onChange(drawLine(drawing, cursor, cursor, !isFilled(drawing, ...cursor)));
    }
  }

  const endStroke = () => {
    stroke.current = null;
  };

  return (
    <div
      className={cn(
        "relative size-32 shrink-0 overflow-hidden rounded-lg border bg-background/60 transition-colors",
        typing ? "border-text-highlight/60" : "border-foreground/15",
      )}
    >
      <svg
        viewBox={`0 0 ${DRAWING_SIZE} ${DRAWING_SIZE}`}
        role="application"
        aria-label="Drawing pad. Arrow keys move, space fills or clears a square."
        tabIndex={0}
        className="block size-full cursor-crosshair touch-none text-text-highlight outline-hidden select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endStroke}
        onPointerCancel={endStroke}
        onKeyDown={onKeyDown}
        onFocus={(e) => setTyping(e.currentTarget.matches(":focus-visible"))}
        onBlur={() => setTyping(false)}
      >
        <defs>
          <pattern id="pad-dots" width="1" height="1" patternUnits="userSpaceOnUse">
            <circle cx="0.5" cy="0.5" r="0.09" className="fill-foreground/50" />
          </pattern>
        </defs>
        <rect width={DRAWING_SIZE} height={DRAWING_SIZE} fill="url(#pad-dots)" />
        <path d={drawingPath(drawing)} fill="currentColor" />
        {typing && (
          <rect x={cursor[0]} y={cursor[1]} width="1" height="1" fill="none" strokeWidth="0.25" className="stroke-highlight" />
        )}
      </svg>
      {isBlank(drawing) && !typing && (
        <span aria-hidden className="pointer-events-none absolute inset-0 m-auto h-fit w-fit rounded bg-background px-1.5 py-0.5 text-[11px] text-foreground">
          Draw here
        </span>
      )}
    </div>
  );
}
