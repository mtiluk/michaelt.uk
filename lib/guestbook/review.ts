import { createHmac, timingSafeEqual } from "node:crypto";
import { decodeDrawing, drawingToBraille } from "@/lib/guestbook/drawing";
import { siteConfig } from "@/lib/site";
import type { GuestbookEntry } from "@/types/guestbook";

/** Where new entries are announced: the contact form's channel, unless the guestbook has its own. */
const webhook = () => process.env.GUESTBOOK_WEBHOOK_URL || process.env.DISCORD_WEBHOOK_URL;

export const canReview = () => Boolean(webhook());

/** Signed with the webhook URL, which is already a secret, so only links sent to the channel work. */
function keyFor(id: string) {
  const secret = webhook();
  return secret ? createHmac("sha256", secret).update(`guestbook:${id}`).digest("hex") : null;
}

export function isReviewKey(id: string, key: string) {
  const expected = keyFor(id);
  return expected !== null && key.length === expected.length && timingSafeEqual(Buffer.from(key), Buffer.from(expected));
}

/** Inside a code block nothing is a link or a mention, so an entry can't fake a review link. */
const quoted = (text: string) => `\`\`\`\n${text.replaceAll("`", "'")}\n\`\`\``;

export async function announce(entry: GuestbookEntry) {
  const url = `${siteConfig.url}/guestbook/review?id=${entry.id}&key=${keyFor(entry.id)}`;
  const res = await fetch(webhook()!, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(5000),
    body: JSON.stringify({
      allowed_mentions: { parse: [] },
      embeds: [
        {
          title: "New guestbook entry: approve or delete",
          url,
          color: 5814783,
          fields: [
            { name: "Name", value: quoted(entry.name) },
            ...(entry.message ? [{ name: "Note", value: quoted(entry.message) }] : []),
            ...(entry.drawing ? [{ name: "Drawing", value: quoted(drawingToBraille(decodeDrawing(entry.drawing))) }] : []),
          ],
          timestamp: entry.createdAt,
        },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Discord webhook failed: ${res.status} ${res.statusText}`);
}
