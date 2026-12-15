"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateCode(length = 10) {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return code;
}

export async function approveAccessRequest(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;
  const days = Number(formData.get("days")) || 30;

  const expires_at = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

  await supabase
    .from("access_requests")
    .update({ status: "approved", code: generateCode(), expires_at })
    .eq("id", id);

  revalidatePath("/dashboard/access-requests");
}

export async function revokeAccessRequest(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;

  await supabase.from("access_requests").update({ status: "revoked" }).eq("id", id);

  revalidatePath("/dashboard/access-requests");
}

export async function deleteAccessRequest(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("access_requests").delete().eq("id", formData.get("id") as string);
  revalidatePath("/dashboard/access-requests");
}
