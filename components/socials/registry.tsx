import { BsGithub, BsLinkedin, BsTwitterX, FaLetterboxd, SiLeetcode } from "@/components/icons/brand";
import { SiDiscord } from "@/components/icons/tech";
import type { Platform } from "@/types/socials";

type PlatformMeta = {
  icon: React.ComponentType<{ className?: string }>;
  /** Sized per mark so they all look the same weight side by side. */
  size: string;
  label: string;
};

export const REGISTRY: Record<Platform, PlatformMeta> = {
  github: { icon: BsGithub, size: "size-3.5", label: "GitHub" },
  letterboxd: { icon: FaLetterboxd, size: "size-4.5", label: "Letterboxd" },
  x: { icon: BsTwitterX, size: "size-3", label: "X" },
  linkedin: { icon: BsLinkedin, size: "size-3", label: "LinkedIn" },
  leetcode: { icon: SiLeetcode, size: "size-3.5", label: "LeetCode" },
  discord: { icon: SiDiscord, size: "size-4", label: "Discord" },
};
