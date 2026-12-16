export default function Caption({ children }: { children?: string }) {
  if (!children) return null;
  return <figcaption className="mt-2.5 text-center text-[12px] leading-snug text-foreground">{children}</figcaption>;
}
