import { isBlank, decodeDrawing, isEncodedDrawing } from "@/lib/guestbook/drawing";
import { allowSigning } from "@/lib/guestbook/rate-limit";
import { announce, canReview } from "@/lib/guestbook/review";
import { addEntry, deleteEntry, getEntries } from "@/lib/guestbook/store";
import { MAX_NAME_LENGTH, MAX_NOTE_LENGTH, cleanText } from "@/lib/guestbook/validation";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4096;

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function GET() {
  try {
    return Response.json(await getEntries(), { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Guestbook read failed:", err);
    return fail("Server error", 500);
  }
}

export async function POST(req: Request) {
  const size = Number(req.headers.get("content-length"));
  if (!size || size > MAX_BODY_BYTES) return fail("That entry is too long", 413);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) ?? {};
  } catch {
    return fail("Invalid JSON", 400);
  }

  // Only bots fill in the hidden field. They get a success, so they don't try again.
  if (typeof body.website === "string" && body.website.trim()) return Response.json({ success: true });

  if (typeof body.name !== "string" || typeof body.message !== "string") return fail("Invalid payload", 400);
  if (body.drawing !== null && !isEncodedDrawing(body.drawing)) return fail("Invalid drawing", 400);

  const name = cleanText(body.name);
  const message = cleanText(body.message);
  const drawing = body.drawing !== null && !isBlank(decodeDrawing(body.drawing)) ? body.drawing : null;

  if (!name) return fail("Add your name first", 400);
  if (!message && !drawing) return fail("Leave a note or draw something first", 400);
  if (name.length > MAX_NAME_LENGTH || message.length > MAX_NOTE_LENGTH) return fail("That entry is too long", 400);

  if (!canReview()) {
    console.error("Guestbook: no webhook is set, so entries can't be reviewed");
    return fail("The guestbook isn't open right now", 503);
  }
  if (!allowSigning(req)) return fail("That's a lot of signing. Try again in an hour.", 429);

  try {
    const entry = await addEntry({ name, message, drawing });
    if (!entry) return fail("The guestbook is full for now. Try again another day.", 503);
    try {
      await announce(entry);
    } catch (err) {
      // Nobody would ever be told about it, so don't keep it.
      await deleteEntry(entry.id);
      throw err;
    }
    return Response.json({ success: true });
  } catch (err) {
    console.error("Guestbook signing failed:", err);
    return fail("Couldn't save that. Please try again.", 500);
  }
}
