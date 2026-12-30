"use client";

import { useActionState, useState } from "react";
import ImageUploadField from "@/components/ImageUploadField";
import SubmitButton from "@/components/SubmitButton";
import type { InternRow } from "@/lib/types";
import { saveIntern } from "./actions";

const label = "text-sm font-semibold text-navy";
const field = "mt-1 w-full rounded-lg border px-3 py-2 font-normal text-navy";

export default function InternForm({ role, roleLabel, intern }: { role: string; roleLabel: string; intern: InternRow | null }) {
  const [state, action] = useActionState(saveIntern, { ok: false, error: null });
  const [live, setLive] = useState(intern?.is_live ?? false);

  return (
    <>
      <form action={action} className="mt-4 grid gap-3 border-t border-black/5 pt-4 md:grid-cols-2">
        <input type="hidden" name="role" value={role} />
        <label className={label}>
          Full name {live && "(required)"}
          <input name="full_name" required={live} defaultValue={intern?.full_name ?? ""} maxLength={120} className={field} />
        </label>
        <label className={label}>
          Name on the badge (big letters)
          <input name="first_name" defaultValue={intern?.first_name ?? ""} maxLength={20} placeholder="First name" className={field} />
        </label>
        <label className={label}>
          Major
          <input name="major" defaultValue={intern?.major ?? ""} maxLength={120} placeholder="Civil Engineering" className={field} />
        </label>
        <label className={label}>
          LinkedIn link
          <input name="linkedin_url" defaultValue={intern?.linkedin_url ?? ""} placeholder="https://www.linkedin.com/in/" className={field} />
        </label>
        <label className={`${label} md:col-span-2`}>
          What they are working on
          <input name="project" defaultValue={intern?.project ?? ""} maxLength={200} placeholder="Planning the spring fundraiser" className={field} />
        </label>
        <div className="md:col-span-2">
          <ImageUploadField name="photo_url" label="Headshot" folder="interns" defaultValue={intern?.photo_url} aspect={330 / 405} />
        </div>
        <label className="flex items-center gap-3 font-semibold text-navy md:col-span-2">
          <input type="checkbox" name="is_live" checked={live} onChange={(e) => setLive(e.target.checked)} className="h-5 w-5 accent-orange" />
          Show them on the page (off means the badge says &ldquo;Could be you&rdquo;)
        </label>
        {state.error && (
          <p role="alert" className="text-sm font-semibold text-pink md:col-span-2">{state.error}</p>
        )}
        <SubmitButton
          className="w-fit rounded-full bg-navy px-6 py-2 text-sm font-bold text-white hover:opacity-90"
          doneText={state.error ? "Not saved" : "✓ Saved"}
        >
          Save {roleLabel}
        </SubmitButton>
      </form>
      <form
        action={action}
        onSubmit={(e) => {
          if (!window.confirm(`Clear the ${roleLabel} badge and go back to "Could be you"?`)) e.preventDefault();
        }}
        className="mt-3 border-t border-black/5 pt-3"
      >
        <input type="hidden" name="role" value={role} />
        <input type="hidden" name="intent" value="reset" />
        <button className="text-sm font-bold text-pink hover:underline">Reset {roleLabel} to &ldquo;Could be you&rdquo;</button>
      </form>
    </>
  );
}
