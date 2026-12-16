import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell, { BackLink } from "@/components/layout/page-shell";
import EntryRow from "@/components/guestbook/entry-row";
import { isReviewKey } from "@/lib/guestbook/review";
import { findEntry } from "@/lib/guestbook/store";

// The address holds the review key, so keep it out of search engines and out of the next site's logs.
export const metadata: Metadata = {
  title: "Review entry",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const button =
  "cursor-pointer rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/50";

export default async function ReviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id, key } = await searchParams;
  // Opening the link changes nothing, because chat apps open links by themselves to preview them.
  if (typeof id !== "string" || typeof key !== "string" || !isReviewKey(id, key)) notFound();
  const entry = await findEntry(id);

  return (
    <PageShell>
      <BackLink href="/guestbook" label="Guestbook" />
      <h1 className="mt-6 font-serif text-[28px] text-text-highlight">Review entry</h1>
      <p className="mt-2 text-[13px] text-foreground">
        {!entry ? "This entry has been deleted." : entry.approved ? "This entry is on your site." : "Only you can see this entry so far."}
      </p>

      {entry && (
        <>
          <div className="mt-6 border-y border-foreground/10">
            <EntryRow entry={entry} last />
          </div>
          <form action="/api/guestbook/review" method="post" className="mt-4 flex gap-2">
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="key" value={key} />
            {!entry.approved && (
              <button name="action" value="approve" className={`${button} bg-text-highlight/15 text-text-highlight hover:bg-text-highlight/25`}>
                Approve
              </button>
            )}
            <button name="action" value="delete" className={`${button} text-foreground hover:bg-text-highlight/5 hover:text-text-highlight`}>
              Delete
            </button>
          </form>
        </>
      )}
    </PageShell>
  );
}
