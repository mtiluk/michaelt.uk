import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { upgradeDrawing } from "@/lib/guestbook/drawing";
import type { GuestbookEntry } from "@/types/guestbook";

type StoredEntry = GuestbookEntry & { approved: boolean };

const MAX_PENDING = 100;
const MAX_SHOWN = 200;

const file = () =>
  process.env.GUESTBOOK_FILE || path.join(/* turbopackIgnore: true */ process.cwd(), "data", "guestbook.json");

async function read(): Promise<StoredEntry[]> {
  try {
    const saved: StoredEntry[] = JSON.parse(await readFile(/* turbopackIgnore: true */ file(), "utf8"));
    return saved.map((entry) => ({ ...entry, drawing: entry.drawing && upgradeDrawing(entry.drawing) }));
  } catch (err) {
    // Only a missing file means "no entries". A damaged one must fail, or the next save would wipe it.
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

let queue: Promise<unknown> = Promise.resolve();

/** Changes run one at a time, and the file is swapped in whole so a crash can't leave half of it. */
function update<T>(change: (entries: StoredEntry[]) => { entries: StoredEntry[]; result: T }): Promise<T> {
  const run = queue.then(async () => {
    const { entries, result } = change(await read());
    const target = file();
    await mkdir(/* turbopackIgnore: true */ path.dirname(target), { recursive: true });
    await writeFile(/* turbopackIgnore: true */ `${target}.tmp`, JSON.stringify(entries, null, 2));
    await rename(`${target}.tmp`, target);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

/** Approved entries, newest first. */
export async function getEntries(): Promise<GuestbookEntry[]> {
  return (await read())
    .filter((entry) => entry.approved)
    .slice(-MAX_SHOWN)
    .reverse()
    .map(({ id, name, message, drawing, createdAt }) => ({ id, name, message, drawing, createdAt }));
}

export async function findEntry(id: string) {
  return (await read()).find((entry) => entry.id === id) ?? null;
}

/** Saves an entry for review, or returns null when too many are already waiting. */
export function addEntry(entry: Pick<GuestbookEntry, "name" | "message" | "drawing">) {
  return update<StoredEntry | null>((entries) => {
    if (entries.filter((e) => !e.approved).length >= MAX_PENDING) return { entries, result: null };
    const added = { id: randomUUID(), ...entry, createdAt: new Date().toISOString(), approved: false };
    return { entries: [...entries, added], result: added };
  });
}

export function approveEntry(id: string) {
  return update<void>((entries) => ({
    entries: entries.map((entry) => (entry.id === id ? { ...entry, approved: true } : entry)),
    result: undefined,
  }));
}

export function deleteEntry(id: string) {
  return update<void>((entries) => ({ entries: entries.filter((entry) => entry.id !== id), result: undefined }));
}
