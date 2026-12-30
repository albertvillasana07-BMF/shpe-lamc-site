"use server";

import { createPublicClient } from "@/lib/supabase/public";
import { notifyBoard } from "@/lib/notify";
import { INTERNSHPE, INTERN_ROLES, applicationWindow, roleName } from "@/lib/internshpe";

type State = { ok: boolean; error: string | null };

export async function submitInternApplication(_prev: State, formData: FormData): Promise<State> {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const isRole = (key: string) => INTERN_ROLES.some((r) => r.key === key);

  // A bot filled in the hidden field: pretend it worked and save nothing
  if (text("website")) return { ok: true, error: null };

  if (applicationWindow() !== "open") {
    return { ok: false, error: `Applications are open ${INTERNSHPE.opensLabel} to ${INTERNSHPE.closesLabel}.` };
  }

  const full_name = text("full_name");
  const email = text("email");
  const major = text("major") || null;
  const first_choice = text("first_choice");
  const second = text("second_choice");
  const second_choice = isRole(second) && second !== first_choice ? second : null;
  const why = text("why");

  if (!full_name || !email || !why || !isRole(first_choice)) {
    return { ok: false, error: "Please fill in your name, email, first choice, and why you want the role." };
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return { ok: false, error: "That email doesn't look right. It should look like you@example.com." };
  }
  if (!formData.get("agree")) {
    return { ok: false, error: "Please check the box about the time commitment." };
  }

  const { error } = await createPublicClient()
    .from("intern_applications")
    .insert({ full_name, email, major, first_choice, second_choice, why });

  if (error) {
    console.error("intern application failed", error.message);
    return { ok: false, error: "Something went wrong and your application didn't send. Please try again." };
  }

  await notifyBoard(`InternSHPE application: ${full_name} (${roleName(first_choice)})`, [
    "Someone applied for InternSHPE.",
    "",
    `Name: ${full_name}`,
    `Email: ${email}`,
    `Major: ${major ?? "not given"}`,
    `First choice: ${roleName(first_choice)}`,
    `Second choice: ${roleName(second_choice) || "none"}`,
    "",
    `Why: ${why}`,
  ]);

  return { ok: true, error: null };
}
