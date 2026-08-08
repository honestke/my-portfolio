import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { contentAssetUrl } from "@/lib/supabase/storage";
import { updateBot } from "../../actions";
import { BotForm } from "../../_components/BotForm";

export default async function EditBotPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: bot } = await supabase.from("bots").select("*").eq("id", id).single();

  if (!bot) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">Edit Bot</h1>
      <div className="mt-6">
        <BotForm
          action={updateBot}
          bot={bot}
          error={error}
          iconUrl={contentAssetUrl(bot.icon_path)}
        />
      </div>
    </div>
  );
}
