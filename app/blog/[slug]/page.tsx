import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getBlog, getBlogs } from "@/lib/blogs";
import { mdxComponents, mdxOptions } from "@/components/article/mdx-components";
import MorePosts from "@/components/article/more-posts";
import PageShell, { BackLink } from "@/components/layout/page-shell";
import References from "@/components/article/references";
import TableOfContents from "@/components/article/toc";
import { formatDate } from "@/lib/dates";
import { getHeadings } from "@/lib/headings";
import { rssAlternate, siteConfig } from "@/lib/site";
import { blogPostingSchema } from "@/lib/schema";
import JsonLd from "@/components/seo/json-ld";

type BlogPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return getBlogs().map((blog) => ({ slug: blog.slug }));
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = getBlog(slug);
  if (!blog) return {};
  return {
    title: blog.title,
    description: blog.description,
    alternates: { canonical: `/blog/${slug}`, types: rssAlternate },
    // The picture comes from opengraph-image.tsx.
    openGraph: {
      type: "article",
      url: `/blog/${slug}`,
      siteName: siteConfig.name,
      title: blog.title,
      description: blog.description,
      locale: "en_GB",
      publishedTime: blog.publishedAt,
    },
    twitter: { card: "summary_large_image", title: blog.title, description: blog.description },
  };
}

export default async function BlogPost({ params }: BlogPageProps) {
  const { slug } = await params;
  const blog = getBlog(slug);
  if (!blog) notFound();
  return (
    <PageShell>
      <JsonLd
        data={blogPostingSchema({
          title: blog.title,
          description: blog.description,
          path: `/blog/${slug}`,
          datePublished: blog.publishedAt,
        })}
      />

      <BackLink />

      <header className="mt-6 mb-10">
        <h1 className="font-serif text-[30px] leading-[1.1] tracking-[-0.01em] text-balance text-text-highlight">
          {blog.title}
        </h1>
        <p className="mt-3 text-[12px] tabular-nums text-text-highlight/65">
          <time dateTime={blog.publishedAt}>{formatDate(blog.publishedAt)}</time>
          {" · "}
          {blog.timeToRead.replace(/\s*minutes?/i, " min read")}
        </p>
        <p className="mt-4 text-[14px] leading-[1.7] text-pretty text-text-highlight/80">{blog.description}</p>
      </header>

      <div className="relative">
        <TableOfContents headings={getHeadings(blog.content)} />
        <article className="[&>:first-child]:mt-0">
          <MDXRemote source={blog.content} components={mdxComponents} options={mdxOptions} />
        </article>
      </div>

      <References content={blog.content} manual={blog.references} />
      <MorePosts slug={slug} />
    </PageShell>
  );
}
