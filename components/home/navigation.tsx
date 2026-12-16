"use client";
import { useRef, useState } from "react";
import { useSound } from "@/lib/audio";
import Projects from "@/components/home/projects";
import Blogs from "@/components/home/blogs";
import LatestDrawings from "@/components/home/latest-drawings";
import Guestbook from "@/components/guestbook";
import { useGuestbook } from "@/components/guestbook/use-guestbook";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/projects";
import type { Blog } from "@/types/blogs";

const TABS = [
  { id: "work", label: "Work" },
  { id: "blogs", label: "Blogs" },
  { id: "guestbook", label: "Guestbook" },
] as const;

/** Panels fade in each time they are shown. */
const PANEL = "motion-safe:animate-[page-in_200ms_ease-out]";

type TabId = (typeof TABS)[number]["id"];

export default function Navigation({ projects, blogs }: { projects: Project[]; blogs: Blog[] }) {
  const [activeTab, setActiveTab] = useState<TabId>("work");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const playSelect = useSound("select");
  const guestbook = useGuestbook();
  const counts: Record<TabId, number | undefined> = {
    work: projects.length,
    blogs: blogs.length,
    guestbook: guestbook.entries?.length,
  };
  const activeIndex = TABS.findIndex((tab) => tab.id === activeTab);

  function selectTab(id: TabId) {
    if (id === activeTab) return;
    playSelect();
    setActiveTab(id);
  }

  function openGuestbook() {
    selectTab("guestbook");
    // The drawing that was clicked is gone now, so carry on from the tab.
    tabRefs.current[TABS.findIndex((tab) => tab.id === "guestbook")]?.focus();
  }

  function onTabKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const next = (index + dir + TABS.length) % TABS.length;
    playSelect();
    setActiveTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="mt-6">
      <div className="mx-auto flex max-w-136 items-center justify-between">
        <div
          role="tablist"
          aria-label="Content sections"
          className="relative inline-grid grid-cols-3 rounded-xl bg-text-highlight/2 p-1"
        >
          {/* Slides between the equal-width tabs. */}
          <span
            aria-hidden
            className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-lg bg-text-highlight/8 transition-transform duration-200 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
          {TABS.map((tab, i) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTab(tab.id)}
                onKeyDown={(e) => onTabKeyDown(e, i)}
                className={cn(
                  "relative flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 sm:px-3.5 text-[13px] leading-tight font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/50",
                  selected
                    ? "text-text-highlight"
                    : "text-foreground hover:text-text-highlight",
                )}
              >
                {tab.label}
                <span className="text-[11px] font-normal tabular-nums text-foreground">{counts[tab.id]}</span>
              </button>
            );
          })}
        </div>
        {activeTab !== "guestbook" && (
          <LatestDrawings entries={guestbook.entries} onOpen={openGuestbook} className="max-sm:hidden" />
        )}
      </div>

      <div className="mt-2 w-full">
        <div role="tabpanel" id="panel-work" aria-labelledby="tab-work" className={PANEL} hidden={activeTab !== "work"}>
          <Projects projects={projects} />
        </div>
        <div role="tabpanel" id="panel-blogs" aria-labelledby="tab-blogs" className={PANEL} hidden={activeTab !== "blogs"}>
          <Blogs blogs={blogs} />
        </div>
        <div role="tabpanel" id="panel-guestbook" aria-labelledby="tab-guestbook" className={cn(PANEL, "pt-2")} hidden={activeTab !== "guestbook"}>
          <Guestbook guestbook={guestbook} />
        </div>
      </div>

      {/* Phones have no room beside the tabs. */}
      {activeTab !== "guestbook" && (
        <LatestDrawings entries={guestbook.entries} onOpen={openGuestbook} className="mt-5 justify-center sm:hidden" />
      )}
    </div>
  );
}
