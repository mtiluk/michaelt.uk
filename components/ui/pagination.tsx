import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type PaginationProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  label: string;
  className?: string;
};

const BUTTON =
  "flex h-7 min-w-7 items-center justify-center rounded-lg px-1.5 transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/50";

/** Every page up to five, otherwise first, last and the pages around the current one ("gap" marks an ellipsis). */
function pageItems(page: number, total: number): (number | "gap")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.min(Math.max(page - 1, 2), total - 3);
  const end = Math.max(Math.min(page + 1, total - 1), 4);
  const middle = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return [1, ...(start > 2 ? (["gap"] as const) : []), ...middle, ...(end < total - 1 ? (["gap"] as const) : []), total];
}

function Arrow({ label, disabled, onClick, icon: Icon }: { label: string; disabled: boolean; onClick: () => void; icon: typeof ChevronLeft }) {
  // aria-disabled rather than disabled, so keyboard focus survives reaching either end.
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={disabled}
      onClick={() => !disabled && onClick()}
      className={cn(BUTTON, disabled ? "cursor-default text-foreground/35" : "cursor-pointer text-foreground hover:bg-text-highlight/4 hover:text-text-highlight")}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}

export default function Pagination({ page, totalPages, onChange, label, className }: PaginationProps) {
  return (
    <nav aria-label={label} className={cn("flex items-center gap-0.5 rounded-xl bg-text-highlight/2 p-1 text-[12px] font-medium tabular-nums", className)}>
      <Arrow label="Previous page" icon={ChevronLeft} disabled={page === 1} onClick={() => onChange(page - 1)} />
      {pageItems(page, totalPages).map((item, i) =>
        item === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className="w-5 text-center text-foreground">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
            onClick={() => item !== page && onChange(item)}
            className={cn(BUTTON, item === page ? "cursor-default bg-text-highlight/8 text-text-highlight" : "cursor-pointer text-foreground hover:bg-text-highlight/4 hover:text-text-highlight")}
          >
            {item}
          </button>
        ),
      )}
      <Arrow label="Next page" icon={ChevronRight} disabled={page === totalPages} onClick={() => onChange(page + 1)} />
    </nav>
  );
}
