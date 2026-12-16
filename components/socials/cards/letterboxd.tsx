"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { LetterboxdFilm, LetterboxdSocial } from "@/types/socials";

function slugify(title: string) {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function filmHref(film: LetterboxdFilm) {
  return `https://letterboxd.com/film/${film.slug ?? slugify(film.title)}/`;
}

/** Letterboxd's three overlapping dots, in colour. */
function Dots() {
  return (
    <svg viewBox="0 0 30 12" aria-hidden className="h-3 w-auto shrink-0">
      <circle cx="6" cy="6" r="6" fill="#ff8000" />
      <circle cx="24" cy="6" r="6" fill="#40bcf4" />
      <circle cx="15" cy="6" r="6" fill="#00e054" />
      <path d="M10.5 2.031a6 6 0 0 1 0 7.938 6 6 0 0 1 0-7.938ZM19.5 2.031a6 6 0 0 1 0 7.938 6 6 0 0 1 0-7.938Z" fill="#fff" />
    </svg>
  );
}

export default function LetterboxdCard({ social }: { social: LetterboxdSocial }) {
  const [hovered, setHovered] = useState<LetterboxdFilm | null>(null);
  const films = (social.films ?? []).slice(0, 4);

  return (
    <div className="w-72 bg-[#14181c] p-4 text-[11px] leading-4 text-[#99aabb]">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-0 items-center gap-2 text-[13px] leading-4.5 font-medium text-white transition-opacity hover:opacity-80"
        >
          <Dots />
          <span className="truncate">{social.handle}</span>
        </Link>
        {social.watched !== undefined && (
          <span className="shrink-0 tabular-nums">
            <span className="font-medium text-white">{social.watched.toLocaleString()}</span> films
          </span>
        )}
      </div>

      {/* Names the film being pointed at, otherwise labels the row. */}
      <p className="mt-4 truncate">
        {hovered ? (
          <>
            <span className="text-white">{hovered.title}</span> {hovered.year}
          </>
        ) : films.length > 0 ? (
          "Recently watched"
        ) : (
          "Nothing logged yet"
        )}
      </p>

      {films.length > 0 && (
        <ul className="mt-2 grid grid-cols-4 gap-2" onPointerLeave={() => setHovered(null)}>
          {films.map((film) => (
            <li key={`${film.title}-${film.year ?? ""}`}>
              <Link
                href={filmHref(film)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${film.title}${film.year ? ` (${film.year})` : ""} on Letterboxd`}
                onPointerEnter={() => setHovered(film)}
                onFocus={() => setHovered(film)}
                onBlur={() => setHovered(null)}
                className="group/film block outline-hidden"
              >
                <span className="relative block aspect-2/3 overflow-hidden rounded-md bg-[#2c3440]">
                  {film.poster && <Image src={film.poster} alt="" fill sizes="72px" className="object-cover" />}
                  <span
                    aria-hidden
                    className="absolute inset-0 rounded-md ring-1 ring-white/15 transition-shadow ring-inset group-hover/film:ring-2 group-hover/film:ring-[#00e054] group-focus-visible/film:ring-2 group-focus-visible/film:ring-[#00e054]"
                  />
                </span>
                {film.rating !== undefined && (
                  <span
                    role="img"
                    aria-label={`${film.rating} out of 5`}
                    className="mt-1.5 block text-center text-[10px] leading-3 text-[#00e054]"
                  >
                    {"★".repeat(Math.floor(film.rating))}
                    {film.rating % 1 >= 0.5 && "½"}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
