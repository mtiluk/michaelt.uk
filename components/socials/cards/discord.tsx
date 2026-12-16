import Image from "next/image";
import Link from "next/link";
import { SiSpotify } from "@/components/icons/brand";
import type { DiscordSocial, DiscordStatus } from "@/types/socials";

const STATUS: Record<DiscordStatus, { label: string; color: string }> = {
  online: { label: "Online", color: "#23a55a" },
  idle: { label: "Idle", color: "#f0b232" },
  dnd: { label: "Do Not Disturb", color: "#f23f43" },
  offline: { label: "Offline", color: "#80848e" },
};

/** The shape inside the status dot, as Discord draws it. */
function StatusDot({ status }: { status: DiscordStatus }) {
  return (
    <span
      role="img"
      aria-label={STATUS[status].label}
      className="absolute right-0 bottom-0 flex size-6 items-center justify-center rounded-full bg-[#232428]"
    >
      <span
        className="relative flex size-4 items-center justify-center overflow-hidden rounded-full"
        style={{ backgroundColor: STATUS[status].color }}
      >
        {status === "dnd" && <span className="h-1 w-2.5 rounded-full bg-[#232428]" />}
        {status === "idle" && <span className="absolute -top-0.5 -left-0.5 size-3 rounded-full bg-[#232428]" />}
        {status === "offline" && <span className="size-2 rounded-full bg-[#232428]" />}
      </span>
    </span>
  );
}

export default function DiscordCard({ social }: { social: DiscordSocial }) {
  const { customStatus, activity, spotify } = social;

  return (
    <div className="w-80 bg-[#232428] text-[#dbdee1]">
      <div className="h-16 bg-[#5865f2]" />

      <div className="px-4 pb-4">
        <div className="flex items-start gap-3">
          <div className="relative -mt-9 shrink-0">
            {social.avatar && (
              <Image
                src={social.avatar}
                alt=""
                width={80}
                height={80}
                className="size-20 rounded-full border-[5px] border-[#232428] object-cover"
              />
            )}
            <StatusDot status={social.status ?? "offline"} />
          </div>
          {customStatus && (
            <p className="relative mt-2 min-w-0 truncate rounded-xl bg-[#383a40] px-3 py-1.5 text-[12px] leading-4.5">
              {customStatus}
            </p>
          )}
        </div>

        <Link href={social.href} target="_blank" rel="noopener noreferrer" className="group/name mt-2 block">
          <span className="block truncate text-[17px] leading-5.5 font-bold text-[#f2f3f5] group-hover/name:underline">
            {social.name}
          </span>
          <span className="block truncate text-[13px] leading-4.5">{social.handle}</span>
        </Link>

        {(activity || spotify) && (
          <div className="mt-3 rounded-lg bg-[#2b2d31] p-3 text-[12px] leading-4.5">
            {spotify ? (
              <>
                <p className="flex items-center justify-between text-[11px] font-medium">
                  Listening to Spotify <SiSpotify className="size-3.5 text-[#1ed760]" />
                </p>
                <div className="mt-2 flex items-center gap-3">
                  {spotify.albumArtUrl && (
                    <Image
                      src={spotify.albumArtUrl}
                      alt=""
                      width={40}
                      height={40}
                      className="size-10 shrink-0 rounded-md object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#f2f3f5]">{spotify.song}</p>
                    <p className="truncate">{spotify.artist}</p>
                  </div>
                </div>
              </>
            ) : (
              <p className="truncate">{activity}</p>
            )}
          </div>
        )}

        <Link
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block truncate rounded-lg bg-[#383a40] px-3 py-2 text-[13px] leading-5 text-[#949ba4] transition-colors hover:bg-[#404249] hover:text-[#dbdee1]"
        >
          Message @{social.handle}
        </Link>
      </div>
    </div>
  );
}
