import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Bot } from "@/lib/types";
import { deleteBot, toggleBotPublish } from "./actions";

export default async function BotsPage() {
  const supabase = await createClient();
  const { data: bots } = await supabase
    .from("bots")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-white">Bots</h1>
        <Link
          href="/dashboard/bots/new"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
        >
          New Bot
        </Link>
      </div>

      <div className="mt-8">
        {!bots || bots.length === 0 ? (
          <div className="rounded-lg border border-dashed border-neutral-800 bg-neutral-950 p-6">
            <p className="text-sm text-neutral-400">No bots yet.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-neutral-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-950 text-neutral-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Platform</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Published</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800 bg-neutral-900">
                {(bots as Bot[]).map((bot) => (
                  <tr key={bot.id}>
                    <td className="px-4 py-3 text-white">{bot.name}</td>
                    <td className="px-4 py-3 text-neutral-400">{bot.platform}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          bot.status === "active"
                            ? "bg-green-600/15 text-green-400"
                            : "bg-neutral-700/40 text-neutral-400"
                        }`}
                      >
                        {bot.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          bot.published
                            ? "bg-green-600/15 text-green-400"
                            : "bg-neutral-700/40 text-neutral-400"
                        }`}
                      >
                        {bot.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <Link
                          href={`/dashboard/bots/${bot.id}/edit`}
                          className="text-blue-400 underline hover:text-blue-300"
                        >
                          Edit
                        </Link>
                        <form action={toggleBotPublish}>
                          <input type="hidden" name="id" value={bot.id} />
                          <button type="submit" className="text-neutral-300 underline hover:text-white">
                            {bot.published ? "Unpublish" : "Publish"}
                          </button>
                        </form>
                        <form action={deleteBot}>
                          <input type="hidden" name="id" value={bot.id} />
                          <button type="submit" className="text-red-400 underline hover:text-red-300">
                            Delete
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
