import Link from "next/link";
import { getBlogs } from "@/lib/blogs";
import { cn } from "@/lib/utils";

/** Links to the posts published either side of this one. */
export default function MorePosts({ slug }: { slug: string }) {
  const blogs = getBlogs();
  const index = blogs.findIndex((blog) => blog.slug === slug);
  const older = blogs[index + 1];
  const newer = blogs[index - 1];
  if (!older && !newer) return null;

  return (
    <nav aria-label="More posts" className="mt-10 grid grid-cols-2 gap-6 border-t border-foreground/15 pt-6">
      {[
        { post: older, label: "Previous" },
        { post: newer, label: "Next" },
      ].map(
        ({ post, label }) =>
          post && (
            <Link
              key={label}
              href={`/blog/${post.slug}`}
              className={cn("group min-w-0", label === "Next" && "col-start-2 text-right")}
            >
              <span className="block text-[12px] text-foreground">{label}</span>
              <span className="mt-1 block text-[14px] font-medium leading-snug text-balance text-text-highlight underline-offset-4 group-hover:underline">
                {post.title}
              </span>
            </Link>
          ),
      )}
    </nav>
  );
}
