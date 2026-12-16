"use client";
import { useState } from "react";
import { ChevronUp, Eraser, Loader2, Maximize2, Minimize2, Trash2, Undo2 } from "lucide-react";
import { useSound } from "@/lib/audio";
import { BLANK, COLORS, EMPTY, isBlank, type Drawing } from "@/lib/guestbook/drawing";
import { MAX_NAME_LENGTH, MAX_NOTE_LENGTH, cleanText } from "@/lib/guestbook/validation";
import { cn } from "@/lib/utils";
import type { GuestbookEntry } from "@/types/guestbook";
import DrawingPad from "./drawing-pad";

const UNDO_STEPS = 50;

const tool =
  "flex size-7 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-text-highlight/5 hover:text-text-highlight focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/50 disabled:pointer-events-none disabled:opacity-35";
const field = "block w-full bg-transparent text-[12px] text-text-highlight outline-hidden placeholder:text-foreground/60";

export default function SignForm({ onSigned }: { onSigned: (entry: GuestbookEntry) => void }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [drawing, setDrawing] = useState<Drawing>(BLANK);
  const [history, setHistory] = useState<Drawing[]>([]);
  const [color, setColor] = useState(1);
  const [big, setBig] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playKey = useSound("keyPress");
  const playSelect = useSound("select");
  const playSend = useSound("send");
  const playSuccess = useSound("success");
  const playError = useSound("error");

  const remember = () => setHistory((steps) => [...steps.slice(1 - UNDO_STEPS), drawing]);

  function pick(next: number) {
    playSelect();
    setColor(next);
  }

  function undo() {
    const previous = history.at(-1);
    if (!previous) return;
    playSelect();
    setDrawing(previous);
    setHistory(history.slice(0, -1));
  }

  function clear() {
    playSelect();
    remember();
    setDrawing(BLANK);
  }

  const ready = Boolean(cleanText(name) && (cleanText(message) || !isBlank(drawing)));

  async function sign(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ready || sending) return;
    playSend();
    setSending(true);
    setError(null);

    const entry = { name: cleanText(name), message: cleanText(message), drawing: isBlank(drawing) ? null : drawing };
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...entry, website }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: unknown } | null;
        throw new Error(typeof data?.error === "string" ? data.error : "Something went wrong. Please try again.");
      }
      playSuccess();
      onSigned({ id: crypto.randomUUID(), ...entry, createdAt: new Date().toISOString() });
      setMessage("");
      setDrawing(BLANK);
      setHistory([]);
      setBig(false);
    } catch (err) {
      playError();
      // fetch throws a TypeError when it never reached the server.
      setError(err instanceof TypeError ? "Couldn't reach the server. Check your connection." : (err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={sign} className="relative rounded-xl bg-text-highlight/4 p-3">
      <div className="flex flex-wrap gap-x-3 gap-y-2">
        <DrawingPad drawing={drawing} color={color} big={big} onStroke={remember} onChange={setDrawing} />

        <div className={cn("flex min-w-0 flex-1 flex-col", big && "order-last basis-full")}>
          <label htmlFor="guestbook-name" className="sr-only">Your name</label>
          <input
            id="guestbook-name"
            value={name}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="nickname"
            placeholder="Your name"
            onChange={(e) => {
              setName(e.target.value);
              playKey();
            }}
            className={`${field} border-b border-foreground/10 pb-2 font-medium`}
          />

          <label htmlFor="guestbook-message" className="sr-only">Your note</label>
          <textarea
            id="guestbook-message"
            value={message}
            maxLength={MAX_NOTE_LENGTH}
            autoComplete="off"
            placeholder="Leave a note"
            onChange={(e) => {
              setMessage(e.target.value);
              playKey();
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }}
            className={`${field} mt-2 min-h-10 flex-1 resize-none leading-5`}
          />

          <div className="flex items-center">
            {message.length > MAX_NOTE_LENGTH - 40 && (
              <span className="ml-auto text-[11px] tabular-nums text-foreground/70">{MAX_NOTE_LENGTH - message.length}</span>
            )}
            <button
              type="submit"
              aria-label="Sign the guestbook"
              aria-busy={sending}
              disabled={!ready || sending}
              className="ml-auto flex size-7 cursor-pointer items-center justify-center rounded-full bg-text-highlight/20 text-text-highlight transition-colors hover:bg-text-highlight/30 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/50 disabled:pointer-events-none disabled:bg-text-highlight/8 disabled:text-text-highlight/35 [span+&]:ml-2"
            >
              {sending ? <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden /> : <ChevronUp className="size-4" aria-hidden />}
            </button>
          </div>
        </div>

        <div className="-mb-1 flex basis-full items-center">
          <div role="group" aria-label="Colour" className="-ml-1 flex">
            {COLORS.map(({ label, value }, i) => (
              <button
                key={label}
                type="button"
                onClick={() => pick(i + 1)}
                aria-label={label}
                title={label}
                aria-pressed={color === i + 1}
                className="group flex h-7 w-5.5 cursor-pointer items-center justify-center rounded-lg focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/50"
              >
                <span
                  style={{ backgroundColor: value }}
                  className={cn(
                    "size-3 rounded-full transition-transform group-hover:scale-115",
                    color === i + 1 && "ring-1 ring-text-highlight ring-offset-2 ring-offset-background",
                  )}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => pick(EMPTY)}
            aria-label="Rubber"
            title="Rubber"
            aria-pressed={color === EMPTY}
            className={cn(tool, color === EMPTY && "bg-text-highlight/10 text-text-highlight")}
          >
            <Eraser className="size-3.5" aria-hidden />
          </button>

          <button type="button" onClick={undo} disabled={history.length === 0} aria-label="Undo drawing" title="Undo" className={cn(tool, "ml-auto")}>
            <Undo2 className="size-3.5" aria-hidden />
          </button>
          <button type="button" onClick={clear} disabled={isBlank(drawing)} aria-label="Clear drawing" title="Clear" className={tool}>
            <Trash2 className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => {
              playSelect();
              setBig(!big);
            }}
            aria-label={big ? "Make the drawing pad smaller" : "Make the drawing pad bigger"}
            title={big ? "Smaller" : "Bigger"}
            className={tool}
          >
            {big ? <Minimize2 className="size-3.5" aria-hidden /> : <Maximize2 className="size-3.5" aria-hidden />}
          </button>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none absolute -left-[9999px] size-0 overflow-hidden">
        <label htmlFor="guestbook-website">Leave this field empty</label>
        <input id="guestbook-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      {error && <p role="alert" className="mt-2 text-[11px] text-red-400/80">{error}</p>}
    </form>
  );
}
