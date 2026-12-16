"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { ContributionDay, GithubSocial } from "@/types/socials";

/** Half a year, so each day is big enough to read. The month names say which half. */
const WEEKS = 26;
const DAYS = 7;
const CELL = 8;
const GAP = 3;
const LABELS = 14;
const VIEW_WIDTH = WEEKS * (CELL + GAP) - GAP;
const VIEW_HEIGHT = LABELS + DAYS * (CELL + GAP) - GAP;
/** GitHub's own dark-theme contribution colours. */
const LEVELS = ["#1c222b", "#0e4429", "#006d32", "#26a641", "#39d353"];

const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

/** The first column of each month, skipping one too close to the right edge to fit its name. */
function monthLabels(weeks: ContributionDay[][]) {
  return weeks.flatMap((week, column) => {
    const first = week.find((day) => day.date.endsWith("-01"));
    return first && column < WEEKS - 2 ? [{ column, name: monthFormat.format(new Date(first.date)) }] : [];
  });
}

export default function GithubCard({ social }: { social: GithubSocial }) {
  const [hovered, setHovered] = useState<ContributionDay | null>(null);
  const weeks = useMemo(() => social.weeks?.slice(-WEEKS), [social.weeks]);

  const graph = useMemo(
    () => (
      <>
        {weeks &&
          monthLabels(weeks).map(({ column, name }) => (
            <text key={`${name}-${column}`} x={column * (CELL + GAP)} y={8} fontSize={9} fill="#9198a1">
              {name}
            </text>
          ))}
        {/* Until the real history arrives (or if it can't be fetched) the squares stay blank. */}
        {Array.from({ length: WEEKS }, (_, column) =>
          Array.from({ length: DAYS }, (_, row) => {
            const day = weeks?.[column]?.[row];
            if (weeks && !day) return null;
            return (
              <rect
                key={`${column}-${row}`}
                x={column * (CELL + GAP)}
                y={LABELS + row * (CELL + GAP)}
                width={CELL}
                height={CELL}
                rx={2}
                fill={LEVELS[day?.level ?? 0]}
                onPointerEnter={day ? () => setHovered(day) : undefined}
              />
            );
          }),
        )}
      </>
    ),
    [weeks],
  );

  return (
    <div className="w-80 bg-[#0d1117] p-4 text-[12px] leading-4.5 text-[#9198a1]">
      <div className="flex items-center gap-3">
        {social.avatar && (
          <Image src={social.avatar} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full object-cover" />
        )}
        <Link href={social.href} target="_blank" rel="noopener noreferrer" className="group/name min-w-0 flex-1">
          <span className="block truncate text-[14px] leading-5 font-semibold text-[#f0f6fc] group-hover/name:text-[#4493f8]">
            {social.name}
          </span>
          <span className="block truncate">{social.handle}</span>
        </Link>
        <Link
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Follow ${social.handle} on GitHub`}
          className="shrink-0 rounded-md bg-[#212830] px-3 py-1 font-medium text-[#f0f6fc] ring-1 ring-[#3d444d] transition-colors ring-inset hover:bg-[#2a313c]"
        >
          Follow
        </Link>
      </div>

      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        className="mt-4 block w-full"
        onPointerLeave={() => setHovered(null)}
        aria-hidden
      >
        {graph}
      </svg>

      <p className="mt-3 h-4.5 truncate tabular-nums">
        {hovered ? (
          <>
            <span className="font-medium text-[#f0f6fc]">{hovered.count || "No"}</span> contribution
            {hovered.count === 1 ? "" : "s"} on {dayFormat.format(new Date(hovered.date))}
          </>
        ) : (
          social.contributions !== undefined && (
            <>
              <span className="font-medium text-[#f0f6fc]">{social.contributions.toLocaleString()}</span> contributions in
              the last year
            </>
          )
        )}
      </p>
    </div>
  );
}
