"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m, MotionConfig } from "motion/react";
import { Check, Copy } from "lucide-react";
import { MdEmail } from "@/components/icons/brand";
import { useGraceClose } from "@/components/ui/use-grace-close";
import { useSound } from "@/lib/audio";
import { cn } from "@/lib/utils";

const COPIED_MS = 1600;

type EmailLinkProps = { email: string; name: string; avatar?: string };

export default function EmailLink({ email, name, avatar }: EmailLinkProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const play = useSound("hover");
  const grace = useGraceClose(useCallback(() => setOpen(false), []));

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }

    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative flex h-5.5 items-center"
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          grace.cancel();
          if (open) return;
          play();
          setOpen(true);
        }}
        onPointerLeave={grace.schedule}
        onFocusCapture={(e) => e.target.matches(":focus-visible") && setOpen(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
        }}
      >
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy email address ${email}`}
          className={cn(
            "inline-flex cursor-pointer items-center rounded-md text-[11px] transition-colors duration-200 hover:text-text-highlight focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-text-highlight/50",
            open ? "text-text-highlight" : "text-foreground",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <m.span
              key={copied ? "copied" : "idle"}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.12 }}
              className="inline-flex items-center gap-1.5"
            >
              {copied ? <Check className="size-3.5" aria-hidden /> : <MdEmail className="size-3.5" aria-hidden />}
              {copied ? "Copied" : "Email"}
            </m.span>
          </AnimatePresence>
        </button>

        {/* Padding rather than a gap, so the pointer can travel up into the popup. Lines up with the box edge. */}
        <div
          inert={!open}
          className={cn(
            "absolute -right-4 bottom-full z-30 pb-3 transition-opacity duration-300 ease-out",
            open ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <div className="w-72 overflow-hidden rounded-xl border border-foreground/15 bg-[#1e1f20] p-4 text-[#e3e3e3] shadow-2xl shadow-black/40">
            <div className="flex items-center gap-3">
              {avatar && (
                <Image src={avatar} alt="" width={48} height={48} className="size-12 shrink-0 rounded-full object-cover" />
              )}
              <div className="min-w-0">
                <p className="truncate text-[15px] leading-5 font-medium">{name}</p>
                <p className="truncate text-[12px] leading-4.5 text-[#c4c7c5]">{email}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2 text-[12px] leading-4 font-medium">
              <a
                href={`mailto:${email}`}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#a8c7fa] py-2 text-[#062e6f] transition-colors hover:bg-[#bdd5fb]"
              >
                <MdEmail className="size-3.5" aria-hidden />
                Send email
              </a>
              <button
                type="button"
                onClick={copy}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#747775] text-[#a8c7fa] transition-colors hover:bg-[#a8c7fa]/10"
              >
                {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
