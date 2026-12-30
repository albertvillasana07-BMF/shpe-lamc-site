import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { majorLabel } from "@/lib/majors";
import type { DirectoryPersonRow, DirectoryRequestRow } from "@/lib/types";
import { PersonForm, RequestButtons } from "./Forms";

export const metadata: Metadata = { title: "Members Page" };

const KIND = { member: "Member", "past-board": "Past board member", alumni: "Alumni" };

export default async function AdminDirectoryPage() {
  const supabase = await createClient();
  const [{ data: requestData, error }, { data: peopleData }] = await Promise.all([
    supabase.from("directory_requests").select("*").order("created_at", { ascending: true }),
    supabase.from("directory_people").select("*").order("full_name", { ascending: true }),
  ]);
  const requests = (requestData ?? []) as DirectoryRequestRow[];
  const waiting = requests.filter((r) => r.status === "pending");
  const people = (peopleData ?? []) as DirectoryPersonRow[];
  const emailOf = (p: DirectoryPersonRow) => requests.find((r) => r.id === p.request_id)?.email;
  const link = "font-semibold text-orange underline";

  return (
    <div>
      <h1 className="mb-2 text-2xl font-extrabold text-navy">Members Page</h1>
      <p className="mb-6 max-w-3xl text-sm text-navy/80">
        Check the major, then approve. They show up on <Link href="/members" className={link}>Members</Link> and on that
        major&apos;s page. Past board members and alumni also go on <Link href="/alumni" className={link}>Past Boards and Alumni</Link>.
        The current board shows up by itself from <Link href="/admin/board" className={link}>Board</Link>.
      </p>

      {error ? (
        <p role="alert" className="rounded-xl bg-pink/10 p-4 font-semibold text-pink">
          The members page tables aren&apos;t set up yet. Run supabase/migrations/007_directory.sql in Supabase.
        </p>
      ) : (
        <>
          <h2 className="mb-3 text-xl text-navy">Waiting ({waiting.length})</h2>
          {waiting.length === 0 && <p className="text-navy/80">Nobody is waiting right now.</p>}
          <ul className="flex flex-col gap-4">
            {waiting.map((r) => (
              <li key={r.id} className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap gap-5">
                  {r.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.photo} alt={`Photo ${r.full_name} sent`} className="h-32 w-24 rounded-lg object-cover" />
                  )}
                  <div className="min-w-0 text-navy/90">
                    <h3 className="text-xl text-navy">{r.full_name}</h3>
                    <p>{[KIND[r.kind], r.role, r.years].filter(Boolean).join(" · ")}</p>
                    <p>{majorLabel(r.field, r.other_major)}</p>
                    {r.now_at && <p>Now at {r.now_at}</p>}
                    <p><a href={`mailto:${r.email}`} className={link}>{r.email}</a></p>
                    {r.linkedin_url && (
                      <p><a href={r.linkedin_url} target="_blank" rel="noopener noreferrer" className={link}>LinkedIn<span className="sr-only"> for {r.full_name} (opens in a new tab)</span></a></p>
                    )}
                  </div>
                </div>
                <RequestButtons request={r} />
              </li>
            ))}
          </ul>

          <h2 className="mb-3 mt-10 text-xl text-navy">On the site ({people.length}, plus the current board)</h2>
          <div className="flex flex-col gap-3">
            {people.map((p) => (
              <details key={p.id} className="rounded-xl border border-black/5 bg-white p-4 shadow-sm">
                <summary className="cursor-pointer">
                  <span className="font-bold text-navy">{p.full_name}</span>
                  <span className="ml-3 text-sm text-navy/70">{[KIND[p.kind], p.role, p.years, majorLabel(p.field, p.other_major)].filter(Boolean).join(" · ")}</span>
                </summary>
                {emailOf(p) && <p className="mt-3 text-sm text-navy/80">Email (only the board sees this): <a href={`mailto:${emailOf(p)}`} className={link}>{emailOf(p)}</a></p>}
                <PersonForm key={JSON.stringify(p)} person={p} />
              </details>
            ))}
            <details className="rounded-xl border-2 border-dashed border-navy/30 bg-white p-4">
              <summary className="cursor-pointer font-bold text-navy">Add someone yourself</summary>
              <p className="mt-2 text-sm text-navy/80">Get their okay first, since their name and photo go public.</p>
              <PersonForm key={people.length} />
            </details>
          </div>
        </>
      )}
    </div>
  );
}
