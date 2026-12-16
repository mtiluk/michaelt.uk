"use client";
import type { GuestbookEntry } from "@/types/guestbook";
import Guestbook from "./index";
import { useGuestbook } from "./use-guestbook";

/** The guestbook on its own page, where the entries arrive with the page. */
export default function StandaloneGuestbook({ entries }: { entries: GuestbookEntry[] }) {
  return <Guestbook guestbook={useGuestbook(entries)} />;
}
