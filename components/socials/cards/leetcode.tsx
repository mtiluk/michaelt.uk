import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { LeetcodeSocial } from "@/types/socials";

const DIFFICULTIES = [
  { key: "easy", label: "Easy", color: "#00b8a3" },
  { key: "medium", label: "Medium", color: "#ffc01e" },
  { key: "hard", label: "Hard", color: "#ff375f" },
] as const;

function Figure({ children }: { children: ReactNode }) {
  return <span className="font-medium text-white">{children}</span>;
}

export default function LeetcodeCard({ social }: { social: LeetcodeSocial }) {
  const { solved, ranking } = social;

  return (
    <div className="w-72 bg-[#1a1a1a] bg-[radial-gradient(120%_100%_at_100%_0%,#ffa11633,transparent_60%)] p-4 text-[11px] leading-4 text-[#eff1f6]/65 tabular-nums">
      <div className="flex items-center gap-3">
        {social.avatar && (
          <Image src={social.avatar} alt="" width={36} height={36} className="size-9 shrink-0 rounded-full object-cover" />
        )}
        <Link href={social.href} target="_blank" rel="noopener noreferrer" className="group/name min-w-0 flex-1">
          <span className="block truncate text-[13px] leading-4.5 font-medium text-white underline-offset-2 group-hover/name:underline">
            {social.name}
          </span>
          <span className="block truncate">@{social.handle}</span>
        </Link>
      </div>

      {solved && (
        <>
          <div aria-hidden className="mt-4 flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-white/10">
            {DIFFICULTIES.filter(({ key }) => solved[key] > 0).map(({ key, color }) => (
              <span key={key} className="rounded-[1px]" style={{ flexGrow: solved[key], backgroundColor: color }} />
            ))}
          </div>
          <ul className="mt-3 flex justify-between">
            {DIFFICULTIES.map(({ key, label, color }) => (
              <li key={key} className="flex items-center gap-1.5">
                <span aria-hidden className="size-1.5 rounded-full" style={{ backgroundColor: color }} />
                {label} <Figure>{solved[key]}</Figure>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-3 flex items-center justify-between gap-3">
        <span>{solved && <><Figure>{solved.total}</Figure> solved</>}</span>
        {ranking !== undefined && <span>Rank <Figure>#{ranking.toLocaleString()}</Figure></span>}
      </div>
    </div>
  );
}
