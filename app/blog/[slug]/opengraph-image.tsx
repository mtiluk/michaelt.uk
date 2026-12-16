import fs from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { getBlog, getBlogs } from "@/lib/blogs";
import { formatDate } from "@/lib/dates";
import { siteConfig } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "The post's title over red smoke";

export const dynamicParams = false;

export function generateStaticParams() {
  return getBlogs().map(({ slug }) => ({ slug }));
}

/** How many `smoke-N.png` backgrounds there are to take turns with. */
const SMOKES = 8;

const asset = (name: string) => fs.readFile(path.join(process.cwd(), "assets/og", name));

const titleSize = (title: string) => (title.length <= 30 ? 138 : title.length <= 55 ? 108 : 84);

/** The picture shown when a post's link is shared. Made once, when the site is built. */
export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const blog = getBlog(slug);
  if (!blog) notFound();

  // Counting from the oldest post, so a new one never changes the others.
  const index = getBlogs().reverse().findIndex((post) => post.slug === slug);
  const [smoke, serif, sans] = await Promise.all([
    asset(`smoke-${(index % SMOKES) + 1}.png`),
    asset("InstrumentSerif-Regular.ttf"),
    asset("Onest-Book.ttf"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "0 80px 70px",
          backgroundImage: `url(data:image/png;base64,${smoke.toString("base64")})`,
          backgroundSize: "1200px 630px",
          fontFamily: "Onest",
          fontSize: 31,
          color: "#d1c5adcc",
        }}
      >
        <div style={{ fontFamily: "Instrument Serif", fontSize: titleSize(blog.title), lineHeight: 1, letterSpacing: "-0.01em", textWrap: "balance", color: "#e6dac1" }}>
          {blog.title}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28 }}>
          <span>{`${siteConfig.name} · ${formatDate(blog.publishedAt)}`}</span>
          <span style={{ color: "#e6dac1" }}>mtil.uk</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Serif", data: serif },
        { name: "Onest", data: sans },
      ],
    },
  );
}
