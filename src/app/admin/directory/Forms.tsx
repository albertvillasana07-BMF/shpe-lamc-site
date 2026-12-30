"use client";

import { useActionState, useState } from "react";
import ImageUploadField from "@/components/ImageUploadField";
import SubmitButton from "@/components/SubmitButton";
import { FIELDS } from "@/lib/majors";
import type { DirectoryPersonRow, DirectoryRequestRow } from "@/lib/types";
import { approveRequest, declineRequest, removePerson, savePerson } from "./actions";

const label = "text-sm font-semibold text-navy";
const input = "mt-1 w-full rounded-lg border px-3 py-2 font-normal text-navy";
const start = { ok: false, error: null };

function MajorOptions() {
  return FIELDS.map((f) => <option key={f.key} value={f.key}>{f.label}</option>);
}

export function RequestButtons({ request: r }: { request: DirectoryRequestRow }) {
  const [state, action] = useActionState(approveRequest, start);
  return (
    <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-black/5 pt-4">
      <form action={action} className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={r.id} />
        <label className={label}>
          Major<span className="sr-only"> for {r.full_name}</span>
          <select name="field" defaultValue={r.field} className={input}><MajorOptions /></select>
        </label>
        <SubmitButton className="rounded-full bg-orange px-6 py-2.5 text-sm font-bold text-white hover:opacity-90" pendingText="Approving…" doneText={state.error ? "Not approved" : "✓ Approved"}>
          Approve<span className="sr-only"> {r.full_name}</span>
        </SubmitButton>
        {state.error && <p role="alert" className="text-sm font-semibold text-pink">{state.error}</p>}
      </form>
      <form
        action={declineRequest}
        onSubmit={(e) => {
          if (!window.confirm(`Decline ${r.full_name}? This deletes what they sent.`)) e.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={r.id} />
        <button className="py-2 text-sm font-bold text-pink hover:underline">Decline<span className="sr-only"> {r.full_name}</span></button>
      </form>
    </div>
  );
}

export function PersonForm({ person: p }: { person?: DirectoryPersonRow }) {
  const [state, action] = useActionState(savePerson, start);
  const [major, setMajor] = useState(p?.field ?? "civil");
  const [kind, setKind] = useState<string>(p?.kind ?? "past-board");
  return (
    <>
      <form action={action} className="mt-4 grid gap-3 border-t border-black/5 pt-4 md:grid-cols-2">
        {p && <input type="hidden" name="id" value={p.id} />}
        <label className={label}>
          Full name (required)
          <input name="full_name" required maxLength={120} defaultValue={p?.full_name} className={input} />
        </label>
        <label className={label}>
          They are a
          <select name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className={input}>
            <option value="member">Member</option>
            <option value="past-board">Past board member</option>
            <option value="alumni">Alumni</option>
          </select>
        </label>
        <label className={label}>
          Major
          <select name="field" value={major} onChange={(e) => setMajor(e.target.value)} className={input}><MajorOptions /></select>
        </label>
        {major === "other" && (
          <label className={label}>
            Which major
            <input name="other_major" maxLength={80} defaultValue={p?.other_major ?? ""} className={input} />
          </label>
        )}
        {kind !== "member" && (
          <>
            <label className={label}>
              Board role
              <input name="role" maxLength={80} defaultValue={p?.role ?? ""} placeholder="Treasurer" className={input} />
            </label>
            <label className={label}>
              Year (type it like 2025–26 so boards group together)
              <input name="years" maxLength={40} defaultValue={p?.years ?? ""} placeholder="2025–26" className={input} />
            </label>
            <label className={label}>
              Where they are now
              <input name="now_at" maxLength={120} defaultValue={p?.now_at ?? ""} placeholder="School or company" className={input} />
            </label>
          </>
        )}
        <label className={label}>
          LinkedIn link
          <input name="linkedin_url" maxLength={300} defaultValue={p?.linkedin_url ?? ""} placeholder="linkedin.com/in/" className={input} />
        </label>
        <label className={`${label} md:col-span-2`}>
          About them (shows on the back of their badge)
          <textarea name="bio" rows={3} maxLength={1000} defaultValue={p?.bio ?? ""} className={input} />
        </label>
        <div className="md:col-span-2">
          <ImageUploadField name="photo_url" label="Headshot" folder="directory" defaultValue={p?.photo_url} aspect={3 / 4} />
        </div>
        {state.error && <p role="alert" className="text-sm font-semibold text-pink md:col-span-2">{state.error}</p>}
        <SubmitButton className="w-fit rounded-full bg-navy px-6 py-2 text-sm font-bold text-white hover:opacity-90" doneText={state.error ? "Not saved" : "✓ Saved"}>
          {p ? <>Save<span className="sr-only"> {p.full_name}</span></> : "Add them"}
        </SubmitButton>
      </form>
      {p && (
        <form
          action={removePerson}
          onSubmit={(e) => {
            if (!window.confirm(`Take ${p.full_name} off the site? This also deletes the email and photo they sent.`)) e.preventDefault();
          }}
          className="mt-3 border-t border-black/5 pt-3"
        >
          <input type="hidden" name="id" value={p.id} />
          <input type="hidden" name="request_id" value={p.request_id ?? ""} />
          <button className="text-sm font-bold text-pink hover:underline">Take {p.full_name} off the site</button>
        </form>
      )}
    </>
  );
}
