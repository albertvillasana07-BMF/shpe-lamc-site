"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// The database only lets approved board members change or delete these

export async function setApplicationStatus(formData: FormData) {
  const supabase = await createClient();
  await supabase
    .from("intern_applications")
    .update({ status: String(formData.get("status")) })
    .eq("id", String(formData.get("id")));
  revalidatePath("/admin/intern-applications");
}

export async function deleteApplication(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("intern_applications").delete().eq("id", String(formData.get("id")));
  revalidatePath("/admin/intern-applications");
}
