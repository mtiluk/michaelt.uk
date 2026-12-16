"use client";
import { useState } from "react";
import { ChevronUp, Loader2, Trash2, Undo2 } from "lucide-react";
import { useSound } from "@/lib/audio";
import { BLANK, encodeDrawing, isBlank, type Drawing } from "@/lib/guestbook/drawing";
import { MAX_NAME_LENGTH, MAX_NOTE_LENGTH, cleanText } from "@/lib/guestbook/validation";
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
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playKey = useSound("keyPress");
  const playSelect = useSound("select");
  const playSend = useSound("send");
  const playSuccess = useSound("success");
  const playError = useSound("error");

  const remember = () => setHistory((steps) => [...steps.slice(1 - UNDO_STEPS), drawing]);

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

    const entry = { name: cleanText(name), message: cleanText(message), drawing: isBlank(drawing) ? null : encodeDrawing(drawing) };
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
      <div className="flex gap-3">
        <DrawingPad drawing={drawing} onStroke={remember} onChange={setDrawing} />

        <div className="flex min-w-0 flex-1 flex-col">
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
            className={`${field} mt-2 flex-1 resize-none leading-5`}
          />

          <div className="-mb-1 -ml-2 flex items-center">
            <button type="button" onClick={undo} disabled={history.length === 0} aria-label="Undo drawing" title="Undo" className={tool}>
              <Undo2 className="size-3.5" aria-hidden />
            </button>
            <button type="button" onClick={clear} disabled={isBlank(drawing)} aria-label="Clear drawing" title="Clear" className={tool}>
              <Trash2 className="size-3.5" aria-hidden />
            </button>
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
      </div>

      <div aria-hidden className="pointer-events-none absolute -left-[9999px] size-0 overflow-hidden">
        <label htmlFor="guestbook-website">Leave this field empty</label>
        <input id="guestbook-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      {error && <p role="alert" className="mt-2 text-[11px] text-red-400/80">{error}</p>}
    </form>
  );
}
