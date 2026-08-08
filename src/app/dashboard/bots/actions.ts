"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

async function uploadAsset(supabase: SupabaseClient, file: File) {
  const ext = file.name.includes(".") ? file.name.split(".").pop() : "png";
  const path = `bots/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("content-assets").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return path;
}

async function removeAssets(supabase: SupabaseClient, paths: (string | null)[]) {
  const toRemove = paths.filter((p): p is string => Boolean(p));
  if (toRemove.length === 0) return;
  await supabase.storage.from("content-assets").remove(toRemove);
}

function readFields(formData: FormData) {
  return {
    name: (formData.get("name") as string).trim(),
    platform: (formData.get("platform") as string).trim(),
    description: (formData.get("description") as string) || null,
    status: (formData.get("status") as string) || "active",
    link_url: (formData.get("link_url") as string).trim(),
    published: formData.get("published") === "on",
  };
}

export async function createBot(formData: FormData) {
  const supabase = await createClient();
  const fields = readFields(formData);

  const file = formData.get("icon") as File | null;
  let icon_path: string | null = null;
  if (file && file.size > 0) {
    icon_path = await uploadAsset(supabase, file);
  }

  const { error } = await supabase.from("bots").insert({ ...fields, icon_path });

  if (error) {
    redirect(`/dashboard/bots/new?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/dashboard/bots");
  revalidatePath("/portfolio");
  redirect("/dashboard/bots");
}

export async function updateBot(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;
  const fields = readFields(formData);

  const { data: existing } = await supabase
    .from("bots")
    .select("icon_path")
    .eq("id", id)
    .single();

  const file = formData.get("icon") as File | null;
  const removeIcon = formData.get("remove_icon") === "on";
  let icon_path = existing?.icon_path ?? null;

  if (file && file.size > 0) {
    await removeAssets(supabase, [icon_path]);
    icon_path = await uploadAsset(supabase, file);
  } else if (removeIcon) {
    await removeAssets(supabase, [icon_path]);
    icon_path = null;
  }

  const { error } = await supabase
    .from("bots")
    .update({ ...fields, icon_path })
    .eq("id", id);

  if (error) {
    redirect(`/dashboard/bots/${id}/edit?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/dashboard/bots");
  revalidatePath("/portfolio");
  redirect("/dashboard/bots");
}

export async function deleteBot(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;

  const { data: existing } = await supabase
    .from("bots")
    .select("icon_path")
    .eq("id", id)
    .single();

  if (existing) {
    await removeAssets(supabase, [existing.icon_path]);
  }

  await supabase.from("bots").delete().eq("id", id);

  revalidatePath("/dashboard/bots");
  revalidatePath("/portfolio");
}

export async function toggleBotPublish(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;

  const { data: existing } = await supabase
    .from("bots")
    .select("published")
    .eq("id", id)
    .single();

  if (existing) {
    await supabase.from("bots").update({ published: !existing.published }).eq("id", id);
  }

  revalidatePath("/dashboard/bots");
  revalidatePath("/portfolio");
}
