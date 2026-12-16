import Image from "next/image";
import Link from "next/link";
import { Link as LinkIcon, MapPin } from "lucide-react";
import { XVerified } from "@/components/icons/badges";
import { BsTwitterX } from "@/components/icons/brand";
import type { XSocial } from "@/types/socials";

export default function XCard({ social }: { social: XSocial }) {
  return (
    <div className="w-80 bg-black text-[#e7e9ea]">
      <div className="relative flex h-24 items-center justify-center overflow-hidden bg-[#16181c]">
        {social.banner ? (
          <Image src={social.banner} alt="" fill sizes="320px" className="object-cover" />
        ) : (
          <BsTwitterX className="size-40 text-white/5" />
        )}
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-start justify-between">
          {social.avatar && (
            <Image
              src={social.avatar}
              alt=""
              width={72}
              height={72}
              className="relative -mt-9 size-18 rounded-full border-4 border-black object-cover"
            />
          )}
          <Link
            href={`https://x.com/intent/follow?screen_name=${social.handle}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow @${social.handle} on X`}
            className="mt-3 rounded-full bg-[#eff3f4] px-4 py-1.5 text-[13px] leading-4 font-bold text-[#0f1419] transition-colors hover:bg-[#d7dbdc]"
          >
            Follow
          </Link>
        </div>

        <Link href={social.href} target="_blank" rel="noopener noreferrer" className="group/name mt-2 block">
          <span className="flex items-center gap-1 text-[17px] leading-5 font-bold">
            <span className="truncate group-hover/name:underline">{social.name}</span>
            {social.verified && <XVerified className="size-4.5 shrink-0 text-[#1d9bf0]" />}
          </span>
          <span className="block text-[13px] leading-5 text-[#71767b]">@{social.handle}</span>
        </Link>
        {social.bio && <p className="mt-3 text-[13px] leading-5 text-pretty">{social.bio}</p>}
        {(social.location || social.website) && (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] leading-4.5 text-[#71767b]">
            {social.location && (
              <span className="flex items-center gap-1.5">
                <MapPin aria-hidden className="size-3.5" />
                {social.location}
              </span>
            )}
            {social.website && (
              <a
                href={`https://${social.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[#1d9bf0] hover:underline"
              >
                <LinkIcon aria-hidden className="size-3.5 text-[#71767b]" />
                {social.website}
              </a>
            )}
          </div>
        )}
        {social.followers !== undefined && (
          <p className="mt-3 text-[13px] leading-5 text-[#71767b]">
            <span className="font-bold text-[#e7e9ea] tabular-nums">{social.followers.toLocaleString()}</span> Followers
          </p>
        )}
      </div>
    </div>
  );
}
