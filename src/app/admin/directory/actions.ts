"use server";

import { revalidatePath } from "next/cache";
import { externalUrl } from "@/lib/externalUrl";
import { isField } from "@/lib/majors";
import { refreshDirectory } from "@/lib/refreshDirectory";
import { createClient } from "@/lib/supabase/server";
import type { DirectoryRequestRow } from "@/lib/types";

type State = { ok: boolean; error: string | null };
const FAILED = { ok: false, error: "That didn't save. Refresh the page and try again." };
const DONE = { ok: true, error: null };

// The database only lets approved board members do any of this

function done() {
  revalidatePath("/admin/directory");
  refreshDirectory();
  return DONE;
}

export async function approveRequest(_prev: State, formData: FormData): Promise<State> {
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const field = String(formData.get("field"));
  const { data } = await supabase.from("directory_requests").select("*").eq("id", id).single();
  const r = data as DirectoryRequestRow | null;
  if (!r || !isField(field)) return FAILED;

  // The photo goes public only now, once the board says yes
  let photo_url: string | null = null;
  if (r.photo) {
    const path = `directory/${r.id}.jpg`;
    const bytes = Buffer.from(r.photo.split(",")[1] ?? "", "base64");
    const { error } = await supabase.storage.from("public-images").upload(path, bytes, { upsert: true, contentType: "image/jpeg" });
    if (error) return { ok: false, error: "Their photo didn't upload, so nothing was approved. Try again." };
    photo_url = supabase.storage.from("public-images").getPublicUrl(path).data.publicUrl;
  }

  const { data: added, error } = await supabase
    .from("directory_people")
    .insert({
      request_id: r.id,
      full_name: r.full_name,
      kind: r.kind,
      field,
      other_major: field === "other" ? r.other_major : null,
      role: r.role,
      years: r.years,
      now_at: r.now_at,
      linkedin_url: r.linkedin_url,
      photo_url,
    })
    .select("id");
  if (error || !added?.length) return FAILED;

  await supabase.from("directory_requests").update({ status: "approved", photo: null }).eq("id", id);
  return done();
}

export async function declineRequest(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("directory_requests").delete().eq("id", String(formData.get("id")));
  done();
}

/** Adds someone when there's no id, saves changes when there is */
export async function savePerson(_prev: State, formData: FormData): Promise<State> {
  const text = (name: string) => String(formData.get(name) ?? "").trim() || null;
  const field = text("field") ?? "";
  const row = {
    full_name: text("full_name"),
    kind: text("kind"),
    field,
    other_major: field === "other" ? text("other_major") : null,
    role: text("role"),
    years: text("years"),
    now_at: text("now_at"),
    bio: text("bio"),
    linkedin_url: externalUrl(text("linkedin_url")),
    photo_url: text("photo_url"),
  };
  if (!row.full_name || !isField(field)) return { ok: false, error: "Add their name and major." };

  const supabase = await createClient();
  const id = text("id");
  const query = supabase.from("directory_people");
  const { data, error } = await (id ? query.update(row).eq("id", id) : query.insert(row)).select("id");
  return error || !data?.length ? FAILED : done();
}

/** Takes them off the site and deletes what they sent us, email and photo included */
export async function removePerson(formData: FormData) {
  const supabase = await createClient();
  const requestId = String(formData.get("request_id") ?? "");
  await supabase.from("directory_people").delete().eq("id", String(formData.get("id")));
  if (requestId) {
    await supabase.from("directory_requests").delete().eq("id", requestId);
    await supabase.storage.from("public-images").remove([`directory/${requestId}.jpg`]);
  }
  done();
}
