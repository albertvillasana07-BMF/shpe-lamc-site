"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { INTERN_ROLES } from "@/lib/internshpe";
import { externalUrl } from "@/lib/externalUrl";

type State = { ok: boolean; error: string | null };

function refresh() {
  revalidatePath("/admin/interns");
  revalidatePath("/internshpe/meet");
}

export async function saveIntern(_prev: State, formData: FormData): Promise<State> {
  const role = String(formData.get("role") ?? "");
  if (!INTERN_ROLES.some((r) => r.key === role)) return { ok: false, error: "Unknown role." };

  const reset = formData.get("intent") === "reset";
  const text = (name: string) => (reset ? null : String(formData.get(name) ?? "").trim() || null);
  const row = {
    role,
    first_name: text("first_name"),
    full_name: text("full_name"),
    major: text("major"),
    project: text("project"),
    linkedin_url: externalUrl(text("linkedin_url")),
    photo_url: text("photo_url"),
    is_live: !reset && formData.get("is_live") === "on",
    updated_at: new Date().toISOString(),
  };
  if (row.is_live && !row.full_name) {
    return { ok: false, error: "Add their full name before you show them on the page." };
  }

  // The database only lets approved board members do this
  const supabase = await createClient();
  const { data, error } = await supabase.from("interns").upsert(row).select("role");
  if (error || !data?.length) return { ok: false, error: "That didn't save. Refresh the page and try again." };

  refresh();
  return { ok: true, error: null };
}
