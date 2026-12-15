"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function readFields(formData: FormData) {
  return {
    title: (formData.get("title") as string).trim(),
    description: (formData.get("description") as string) || null,
    icon: (formData.get("icon") as string) || "code",
    sort_order: Number(formData.get("sort_order")) || 0,
    published: formData.get("published") === "on",
  };
}

function revalidateServices() {
  revalidatePath("/dashboard/services");
  revalidatePath("/services");
  revalidatePath("/");
}

export async function createService(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("services").insert(readFields(formData));

  if (error) {
    redirect(`/dashboard/services/new?error=${encodeURIComponent(error.message)}`);
  }

  revalidateServices();
  redirect("/dashboard/services");
}

export async function updateService(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;

  const { error } = await supabase.from("services").update(readFields(formData)).eq("id", id);

  if (error) {
    redirect(`/dashboard/services/${id}/edit?error=${encodeURIComponent(error.message)}`);
  }

  revalidateServices();
  redirect("/dashboard/services");
}

export async function deleteService(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("services").delete().eq("id", formData.get("id") as string);
  revalidateServices();
}

export async function toggleServicePublish(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;

  const { data: existing } = await supabase.from("services").select("published").eq("id", id).single();

  if (existing) {
    await supabase.from("services").update({ published: !existing.published }).eq("id", id);
  }

  revalidateServices();
}
