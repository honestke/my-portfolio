import Image from "next/image";
import { Bot as BotIcon, ExternalLink } from "lucide-react";
import type { Bot } from "@/lib/types";
import { contentAssetUrl } from "@/lib/supabase/storage";
import { TrackedLink } from "./TrackedLink";

export function BotCard({ bot }: { bot: Bot }) {
  const iconUrl = contentAssetUrl(bot.icon_path);

  return (
    <div className="glass-panel flex flex-col rounded-2xl p-6 transition hover:border-emerald/30">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {iconUrl ? (
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl">
              <Image src={iconUrl} alt={bot.name} fill className="object-cover" />
            </div>
          ) : (
            <span className="glass-panel flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-emerald">
              <BotIcon size={20} />
            </span>
          )}
          <div>
            <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
              {bot.name}
            </h3>
            <p className="text-xs text-neutral-500">{bot.platform}</p>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            bot.status === "active"
              ? "bg-emerald/15 text-emerald"
              : "bg-neutral-500/15 text-neutral-500"
          }`}
        >
          {bot.status === "active" ? "Active" : "Inactive"}
        </span>
      </div>

      {bot.description && (
        <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">{bot.description}</p>
      )}

      <TrackedLink
        href={bot.link_url}
        target="_blank"
        rel="noreferrer"
        eventKind="outbound_click"
        eventTarget={bot.link_url}
        className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-md bg-emerald px-3 py-1.5 text-xs font-medium text-black transition hover:brightness-110"
      >
        <ExternalLink size={14} />
        Try it
      </TrackedLink>
    </div>
  );
}
