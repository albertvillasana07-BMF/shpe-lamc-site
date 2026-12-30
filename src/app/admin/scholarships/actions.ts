"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { externalUrl } from "@/lib/externalUrl";
import { TAGS } from "@/lib/scholarships";

function refresh() {
  revalidatePath("/admin/scholarships");
  revalidatePath("/scholarships");
}

function fields(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "").trim() || null;
  return {
    title: text("title") ?? "",
    description: text("description"),
    amount: text("amount"),
    deadline: text("deadline"),
    link: externalUrl(text("link")),
    // The form only has these once migration 008 has run
    ...(formData.has("extras")
      ? {
          opens: text("opens"),
          repeats_yearly: formData.get("repeats_yearly") === "on",
          eligibility: text("eligibility"),
          tags: TAGS.map((t) => t.key).filter((key) => formData.getAll("tags").includes(key)),
        }
      : {}),
  };
}

export async function createScholarship(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("scholarships").insert(fields(formData));
  refresh();
}

export async function updateScholarship(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("scholarships").update(fields(formData)).eq("id", String(formData.get("id")));
  refresh();
}

export async function deleteScholarship(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("scholarships").delete().eq("id", String(formData.get("id")));
  refresh();
}

/** One click: put the dates the weekly check found on the site */
export async function applyFoundDates(formData: FormData) {
  const supabase = await createClient();
  const deadline = String(formData.get("deadline") ?? "");
  const opens = String(formData.get("opens") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return;
  await supabase.from("scholarships").update({ deadline, opens: opens || null }).eq("id", String(formData.get("id")));
  refresh();
}

export async function ignoreFoundDates(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("scholarship_checks").update({ ignored: true }).eq("scholarship_id", String(formData.get("id")));
  revalidatePath("/admin/scholarships");
}
