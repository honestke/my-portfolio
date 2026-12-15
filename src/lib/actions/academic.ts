"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ACCESS_COOKIE } from "@/lib/academic-access";

export async function requestAcademicAccess(formData: FormData) {
  const name = (formData.get("name") as string)?.trim();
  const email = (formData.get("email") as string)?.trim();
  const reason = (formData.get("reason") as string)?.trim() || null;

  if (!name || !email) {
    redirect("/academic?access=error");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("access_requests").insert({ name, email, reason });

  if (error) {
    redirect("/academic?access=error");
  }

  redirect("/academic?access=requested");
}

export async function enterAcademicCode(formData: FormData) {
  const code = ((formData.get("code") as string) ?? "").trim().toUpperCase();
  if (!code) {
    redirect("/academic?access=invalid");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_access_code", { p_code: code });

  if (error || data !== true) {
    redirect("/academic?access=invalid");
  }

  (await cookies()).set(ACCESS_COOKIE, code, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect("/academic");
}

export async function leaveAcademic() {
  (await cookies()).delete(ACCESS_COOKIE);
  redirect("/academic");
}
