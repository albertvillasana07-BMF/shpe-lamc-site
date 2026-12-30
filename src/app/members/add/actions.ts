"use server";

import { externalUrl } from "@/lib/externalUrl";
import { isField, majorLabel } from "@/lib/majors";
import { notifyBoard } from "@/lib/notify";
import { createPublicClient } from "@/lib/supabase/public";

type State = { ok: boolean; error: string | null };
const KINDS: Record<string, string> = { member: "Member", "past-board": "Past board member", alumni: "Alumni" };

export async function askToBeAdded(_prev: State, formData: FormData): Promise<State> {
  const text = (name: string, max = 120) => String(formData.get(name) ?? "").trim().slice(0, max);

  // A bot filled in the hidden field: pretend it worked and save nothing
  if (text("website")) return { ok: true, error: null };

  const kind = text("kind");
  const field = text("field");
  const full_name = text("full_name");
  const email = text("email", 200);
  if (!full_name || !email || !(kind in KINDS) || !isField(field)) {
    return { ok: false, error: "Please fill in your name, major and email." };
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return { ok: false, error: "That email doesn't look right. It should look like you@example.com." };
  }
  const other_major = field === "other" ? text("other_major", 80) || null : null;
  if (field === "other" && !other_major) return { ok: false, error: "Please type your major." };
  if (!formData.get("agree")) return { ok: false, error: "Please check the box so we know it's okay to show you." };

  const typedLink = text("linkedin_url", 300);
  const linkedin_url = externalUrl(typedLink);
  if (typedLink && !/(^|\.)linkedin\.com$/.test(linkedin_url ? new URL(linkedin_url).hostname : "")) {
    return { ok: false, error: "That LinkedIn link doesn't look right. It should start with linkedin.com/in/, or leave it blank." };
  }

  const photo = String(formData.get("photo") ?? "");
  const past = kind !== "member";
  const { error } = await createPublicClient().from("directory_requests").insert({
    full_name,
    email,
    kind,
    field,
    other_major,
    role: (past && text("role", 80)) || null,
    years: (past && text("years", 40)) || null,
    now_at: (past && text("now_at")) || null,
    linkedin_url,
    photo: photo.startsWith("data:image/jpeg;base64,") && photo.length < 700_000 ? photo : null,
  });
  if (error) {
    console.error("directory request failed", error.message);
    return { ok: false, error: "Something went wrong and it didn't send. Please try again." };
  }

  await notifyBoard(`Members page request: ${full_name}`, [
    "Someone wants to be on the Members page.",
    "",
    `Name: ${full_name}`,
    `Kind: ${KINDS[kind]}`,
    `Major: ${majorLabel(field, other_major)}`,
    `Email: ${email}`,
    "",
    "Approve or decline it in the admin area, under Members Page.",
  ]);
  return { ok: true, error: null };
}
