import GithubSlugger from "github-slugger";

export type Heading = { id: string; title: string; level: number };

/** The h2s and h3s of a post, with the same ids rehype-slug gives them. */
export function getHeadings(content: string): Heading[] {
  const slugger = new GithubSlugger();
  const prose = content.replace(/^```[\s\S]*?^```/gm, "");

  return [...prose.matchAll(/^(#{1,6})\s+(.+?)\s*$/gm)]
    .map(([, hashes, text]) => {
      const title = text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "");
      // Slug every level, so repeated titles are numbered as rehype-slug numbers them.
      return { id: slugger.slug(title), title, level: hashes.length };
    })
    .filter(({ level }) => level === 2 || level === 3);
}
