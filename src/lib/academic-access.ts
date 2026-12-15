import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export const ACCESS_COOKIE = "hs_academic_access";

/**
 * True when the visitor holds a code that is currently approved and unexpired.
 * The code is re-checked against the database on every request, so revoking or
 * expiring a code takes effect immediately.
 */
export async function hasAcademicAccess(): Promise<boolean> {
  const code = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!code) return false;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_access_code", { p_code: code });
  return !error && data === true;
}
