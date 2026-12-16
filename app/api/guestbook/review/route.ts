import { isReviewKey } from "@/lib/guestbook/review";
import { approveEntry, deleteEntry } from "@/lib/guestbook/store";

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const id = String(form?.get("id") ?? "");
  const key = String(form?.get("key") ?? "");
  if (!isReviewKey(id, key)) return new Response("Not found", { status: 404 });

  const action = form?.get("action");
  if (action === "approve") await approveEntry(id);
  else if (action === "delete") await deleteEntry(id);
  else return new Response("Unknown action", { status: 400 });

  return new Response(null, {
    status: 303,
    headers: { Location: `/guestbook/review?${new URLSearchParams({ id, key })}` },
  });
}
