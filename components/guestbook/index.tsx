"use client";
import { useState } from "react";
import { AnimatePresence, m, MotionConfig } from "motion/react";
import { useSound } from "@/lib/audio";
import Pagination from "@/components/ui/pagination";
import EntryRow from "./entry-row";
import SignForm from "./sign-form";
import type { Guestbook as GuestbookState } from "./use-guestbook";

const PER_PAGE = 5;

export default function Guestbook({ guestbook }: { guestbook: GuestbookState }) {
  const { entries, failed, mine, addMine } = guestbook;
  const [page, setPage] = useState(1);
  const playSelect = useSound("select");

  const total = entries?.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const shown = entries?.slice((page - 1) * PER_PAGE, page * PER_PAGE) ?? [];

  return (
    <div className="mx-auto max-w-136">
      <SignForm onSigned={addMine} />

      <MotionConfig reducedMotion="user">
        <AnimatePresence initial={false}>
          {mine.map((entry) => (
            <m.div
              key={entry.id}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              transition={{ type: "spring", visualDuration: 0.4, bounce: 0.1 }}
              className="overflow-hidden"
            >
              <EntryRow entry={entry} waiting last={total === 0 && entry === mine.at(-1)} />
            </m.div>
          ))}
        </AnimatePresence>
      </MotionConfig>

      <div key={page} className="motion-safe:animate-[page-in_200ms_ease-out]">
        {shown.map((entry, i) => (
          <EntryRow key={entry.id} entry={entry} last={i === shown.length - 1} />
        ))}
      </div>

      {total === 0 && mine.length === 0 && (
        <p className="py-8 text-center text-[12px] text-foreground" role="status">
          {failed ? "Couldn't load the guestbook. Try refreshing." : entries ? "No one has signed yet. Be the first." : "Loading…"}
        </p>
      )}

      {totalPages > 1 && (
        <div className="mt-1.75 flex items-center justify-between">
          <p aria-live="polite" className="text-[12px] tabular-nums text-foreground">
            {(page - 1) * PER_PAGE + 1}–{(page - 1) * PER_PAGE + shown.length} of {total}
          </p>
          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={(next) => {
              playSelect();
              setPage(next);
            }}
            label="Guestbook pages"
          />
        </div>
      )}
    </div>
  );
}
