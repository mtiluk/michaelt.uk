import type { Metadata } from "next";
import PageShell, { BackLink } from "@/components/layout/page-shell";
import StandaloneGuestbook from "@/components/guestbook/standalone";
import { getEntries } from "@/lib/guestbook/store";
import { rssAlternate } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Guestbook",
  description: "Leave a note and a tiny drawing on Michael Tilley's site.",
  alternates: { canonical: "/guestbook", types: rssAlternate },
};

export default async function GuestbookPage() {
  return (
    <PageShell>
      <BackLink />
      <h1 className="mt-6 font-serif text-[28px] text-text-highlight">Guestbook</h1>
      <p className="mt-2 mb-6 text-[13px] text-foreground">
        Leave a note, a tiny drawing, or both. I read each one before it goes up.
      </p>
      <StandaloneGuestbook entries={await getEntries()} />
    </PageShell>
  );
}
