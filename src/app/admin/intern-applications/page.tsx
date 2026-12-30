import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import SubmitButton from "@/components/SubmitButton";
import { roleName } from "@/lib/internshpe";
import type { InternApplicationRow } from "@/lib/types";
import { setApplicationStatus } from "./actions";
import DeleteButton from "./DeleteButton";

export const metadata: Metadata = { title: "Intern Applications" };

const STATUS = { new: "New", interview: "Interview", picked: "Picked", "not-picked": "Not picked" };

export default async function InternApplicationsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("intern_applications")
    .select("*")
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as InternApplicationRow[];

  return (
    <div>
      <h1 className="mb-2 text-2xl font-extrabold text-navy">Intern Applications</h1>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-navy/80">
          Everyone who applied for InternSHPE ({rows.length} total). Only the board can see this.
        </p>
        {rows.length > 0 && (
          <a href="/admin/intern-applications/export" className="rounded-full bg-navy px-5 py-2 text-sm font-bold text-white hover:opacity-90">
            Download applications (spreadsheet)
          </a>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-pink/10 p-4 font-semibold text-pink">
          The applications table isn&apos;t set up yet. Run supabase/migrations/006_internshpe.sql in Supabase.
        </p>
      )}
      {!error && rows.length === 0 && <p className="text-navy/80">No applications yet.</p>}

      <ul className="flex flex-col gap-4">
        {rows.map((a) => (
          <li key={a.id} className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
            <h2 className="text-xl text-navy">{a.full_name}</h2>
            <p className="text-sm text-navy/80">
              <a href={`mailto:${a.email}`} className="font-semibold text-orange underline">{a.email}</a>
              {a.major && ` · ${a.major}`} · {new Date(a.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Los_Angeles" })}
            </p>
            <p className="mt-2 text-navy">
              <strong>{roleName(a.first_choice)}</strong>
              {a.second_choice && `, or ${roleName(a.second_choice)}`}
            </p>
            <p className="mt-2 whitespace-pre-line break-words text-navy/90">{a.why}</p>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-black/5 pt-4">
              <form action={setApplicationStatus} className="flex items-end gap-3">
                <input type="hidden" name="id" value={a.id} />
                <label className="text-sm font-semibold text-navy">
                  Status<span className="sr-only"> for {a.full_name}</span>
                  <select key={a.status} name="status" defaultValue={a.status} className="mt-1 block rounded-lg border px-3 py-2 font-normal">
                    {Object.entries(STATUS).map(([value, name]) => (
                      <option key={value} value={value}>{name}</option>
                    ))}
                  </select>
                </label>
                <SubmitButton className="rounded-full bg-navy px-5 py-2 text-sm font-bold text-white hover:opacity-90">Save</SubmitButton>
              </form>
              <DeleteButton id={a.id} name={a.full_name} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
