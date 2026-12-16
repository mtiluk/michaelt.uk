"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useSound } from "@/lib/audio";
import type { Blog } from "@/types/blogs";
import EmptyState from "@/components/ui/empty-state";
import Pagination from "@/components/ui/pagination";
import { HoverHighlight, useHoverHighlight } from "@/components/ui/hover-highlight";
import { formatDate } from "@/lib/dates";

const PER_PAGE = 4;

function BlogItem({ blog }: { blog: Blog }) {
  const [month, year] = formatDate(blog.publishedAt).split(" ");

  return (
    <Link
      href={`/blog/${blog.slug}`}
      data-blog-item
      className="group relative block w-full rounded-lg pt-4 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/40"
    >
      <div className="mx-auto max-w-136 border-b border-foreground/10 pb-4 transition-colors group-hover:border-transparent group-last:border-transparent">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="min-w-0 truncate text-[14px] font-medium leading-tight text-text-highlight">
            {blog.title}
          </h3>
          <p className="shrink-0 text-[11px] leading-tight tabular-nums text-foreground/70">
            <time dateTime={blog.publishedAt}>
              {month.slice(0, 3)} {year}
            </time>
            {" · "}
            {blog.timeToRead.replace(/\s*minutes?/i, " min")}
          </p>
        </div>
        {/* Always two lines tall, so every row and page is the same height. */}
        <p className="mt-1.5 line-clamp-2 min-h-[2lh] text-[12px] leading-relaxed text-pretty text-foreground/85 transition-colors group-hover:text-foreground sm:pr-28">
          {blog.description}
        </p>
      </div>
    </Link>
  );
}

export default function Blogs({ blogs }: { blogs: Blog[] }) {
  const [page, setPage] = useState(1);
  const highlight = useHoverHighlight("data-blog-item");
  const topRef = useRef<HTMLDivElement>(null);

  const playSelect = useSound("select");

  const totalPages = Math.max(1, Math.ceil(blogs.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = blogs.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE,
  );

  const firstShown = (currentPage - 1) * PER_PAGE + 1;
  const lastShown = firstShown + pageItems.length - 1;
  // Blank rows keep the list one height, so the controls stay put on a short last page.
  const blankRows = totalPages > 1 ? PER_PAGE - pageItems.length : 0;

  function goToPage(next: number) {
    playSelect();
    setPage(next);
    topRef.current?.scrollIntoView({ block: "nearest" });
  }

  if (blogs.length === 0) {
    return <EmptyState message="No blogs yet" />;
  }

  return (
    <div ref={topRef} className="scroll-mt-24">
      <div key={currentPage} className="motion-safe:animate-[page-in_200ms_ease-out]">
        <HoverHighlight highlight={highlight}>
          {pageItems.map((blog) => <BlogItem key={blog.slug} blog={blog} />)}
        </HoverHighlight>
        {Array.from({ length: blankRows }, (_, i) => (
          <div key={i} aria-hidden inert className="invisible">
            <BlogItem blog={pageItems[0]} />
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mx-auto mt-1.75 flex max-w-136 items-center justify-between">
          <p aria-live="polite" className="text-[12px] tabular-nums text-foreground">
            {firstShown === lastShown ? firstShown : `${firstShown}–${lastShown}`} of {blogs.length}
          </p>
          <Pagination page={currentPage} totalPages={totalPages} onChange={goToPage} label="Blog pages" />
        </div>
      )}
    </div>
  );
}
