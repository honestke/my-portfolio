"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Bot } from "@/lib/types";
import { FileDropzone } from "@/app/dashboard/projects/_components/FileDropzone";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  bot?: Bot;
  error?: string;
  iconUrl?: string | null;
};

const inputClass =
  "w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500";
const labelClass = "mb-1 block text-sm text-neutral-300";

export function BotForm({ action, bot, error, iconUrl }: Props) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  return (
    <form action={action} onSubmit={() => setSubmitting(true)} className="max-w-2xl space-y-5">
      {bot && <input type="hidden" name="id" value={bot.id} />}

      {error && (
        <div className="rounded-md border border-red-900 bg-red-950 px-3 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className={labelClass}>
            Name
          </label>
          <input id="name" name="name" type="text" required defaultValue={bot?.name} className={inputClass} />
        </div>
        <div>
          <label htmlFor="platform" className={labelClass}>
            Platform
          </label>
          <input
            id="platform"
            name="platform"
            type="text"
            required
            list="platform-suggestions"
            defaultValue={bot?.platform}
            placeholder="Telegram"
            className={inputClass}
          />
          <datalist id="platform-suggestions">
            <option value="Telegram" />
            <option value="Discord" />
            <option value="WhatsApp" />
            <option value="Slack" />
            <option value="Web" />
          </datalist>
        </div>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={bot?.description ?? ""}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="status" className={labelClass}>
            Status
          </label>
          <select id="status" name="status" defaultValue={bot?.status ?? "active"} className={inputClass}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div>
          <label htmlFor="link_url" className={labelClass}>
            Link URL
          </label>
          <input
            id="link_url"
            name="link_url"
            type="url"
            required
            defaultValue={bot?.link_url}
            placeholder="https://t.me/your_bot"
            className={inputClass}
          />
        </div>
      </div>

      <FileDropzone
        name="icon"
        label="Icon (optional)"
        accept={{ "image/*": [] }}
        existingUrl={iconUrl}
        removeFieldName="remove_icon"
      />

      <label className="flex items-center gap-2 text-sm text-neutral-300">
        <input type="checkbox" name="published" defaultChecked={bot?.published ?? false} />
        Published (visible on the public site)
      </label>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-60"
        >
          {submitting ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/dashboard/bots")}
          className="rounded-md border border-neutral-700 px-4 py-2 text-sm text-neutral-300 transition hover:bg-neutral-900"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
