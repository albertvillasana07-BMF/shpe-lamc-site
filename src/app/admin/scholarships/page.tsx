import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import SubmitButton from "@/components/SubmitButton";
import { externalUrl } from "@/lib/externalUrl";
import { todayInLA } from "@/lib/dates";
import { TAGS, readScholarship, shortDate } from "@/lib/scholarships";
import type { ScholarshipCheckRow, ScholarshipRow } from "@/lib/types";
import { createScholarship, deleteScholarship, ignoreFoundDates, updateScholarship, applyFoundDates } from "./actions";

export const metadata: Metadata = { title: "Scholarships" };

const label = "text-sm font-semibold text-navy";
const input = "mt-1 w-full rounded-lg border px-3 py-2 font-normal text-navy";

function Fields({ s, extras }: { s?: ScholarshipRow; extras: boolean }) {
  return (
    <>
      <label className={`${label} md:col-span-2`}>
        Scholarship title (required)
        <input name="title" required defaultValue={s?.title} className={input} />
      </label>
      <label className={label}>
        Amount
        <input name="amount" defaultValue={s?.amount ?? ""} placeholder="$2,500" className={input} />
      </label>
      <label className={label}>
        Application link
        <input name="link" defaultValue={s?.link ?? ""} placeholder="https://" className={input} />
      </label>
      {extras && (
        <label className={label}>
          Opens
          <input name="opens" type="date" defaultValue={s?.opens ?? ""} className={input} />
        </label>
      )}
      <label className={label}>
        Deadline
        <input name="deadline" type="date" defaultValue={s?.deadline ?? ""} className={input} />
      </label>
      <label className={`${label} md:col-span-2`}>
        Description
        <textarea name="description" rows={2} defaultValue={s?.description ?? ""} className={input} />
      </label>
      {extras && (
        <>
          <input type="hidden" name="extras" value="1" />
          <label className={`${label} md:col-span-2`}>
            Who can apply
            <textarea name="eligibility" rows={2} defaultValue={s?.eligibility ?? ""} placeholder="2.5 GPA, transferring next fall" className={input} />
          </label>
          <fieldset className="md:col-span-2">
            <legend className={label}>Good for (these are the filters students see)</legend>
            <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2">
              {TAGS.map((t) => (
                <label key={t.key} className="flex items-center gap-2 text-sm text-navy">
                  <input type="checkbox" name="tags" value={t.key} defaultChecked={s?.tags?.includes(t.key)} className="h-5 w-5 accent-orange" />
                  {t.label}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex items-center gap-2 text-sm font-semibold text-navy md:col-span-2">
            <input type="checkbox" name="repeats_yearly" defaultChecked={s ? s.repeats_yearly : true} className="h-5 w-5 accent-orange" />
            Happens every year (keeps it on the site after the deadline and moves it to next year)
          </label>
        </>
      )}
    </>
  );
}

export default async function AdminScholarshipsPage() {
  const supabase = await createClient();
  const [{ data }, { error: noExtras }, { data: checkData }] = await Promise.all([
    supabase.from("scholarships").select("*").order("title", { ascending: true }),
    supabase.from("scholarships").select("opens").limit(1),
    supabase.from("scholarship_checks").select("*"),
  ]);
  const rows = (data ?? []) as ScholarshipRow[];
  const checks = (checkData ?? []) as ScholarshipCheckRow[];
  const extras = !noExtras;
  const today = todayInLA();

  // Dates the weekly check found that aren't on the site yet
  const news = checks.flatMap((c) => {
    const s = rows.find((r) => r.id === c.scholarship_id);
    const fresh = s && !c.ignored && c.found_deadline && c.found_deadline >= today && c.found_deadline !== s.deadline;
    return fresh ? [{ s, c }] : [];
  });
  const lastCheck = checks.map((c) => c.checked_at).sort().pop();
  const stuck = rows.filter((r) => checks.some((c) => c.scholarship_id === r.id && !c.ok));

  return (
    <div>
      <h1 className="mb-2 text-2xl font-extrabold text-navy">Scholarships</h1>
      <p className="mb-6 max-w-3xl text-sm text-navy/80">
        The page sorts itself: open now, coming up, then later. Yearly ones roll to next year on their own.
        {extras && " Every Monday the site visits each scholarship's page and looks for new dates. If it finds some, they show up here for you to confirm."}
      </p>
      {!extras && (
        <p role="alert" className="mb-6 rounded-xl bg-pink/10 p-4 font-semibold text-pink">
          The new scholarship fields aren&apos;t set up yet. Run supabase/migrations/008_scholarships.sql in Supabase.
        </p>
      )}

      {extras && (
        <section aria-labelledby="new-dates" className="mb-8 rounded-2xl border border-teal/30 bg-teal/5 p-6">
          <h2 id="new-dates" className="text-lg text-navy">New dates found ({news.length})</h2>
          <p className="mt-1 text-sm text-navy/80">
            {lastCheck ? `Last checked ${shortDate(lastCheck.slice(0, 10), true)}.` : "The weekly check hasn't run yet."}
            {stuck.length > 0 && ` Couldn't read: ${stuck.map((s) => s.title).join(", ")}. Look at ${stuck.length === 1 ? "that one" : "those"} yourself.`}
          </p>
          <ul className="mt-4 flex flex-col gap-3">
            {news.map(({ s, c }) => (
              <li key={s.id} className="rounded-xl border border-black/5 bg-white p-4 shadow-sm">
                <h3 className="font-bold text-navy">{s.title}</h3>
                <p className="mt-1 text-navy">
                  {c.found_opens && <>Opens <strong>{shortDate(c.found_opens, true)}</strong>, </>}
                  {c.found_opens ? "due" : "Due"} <strong>{shortDate(c.found_deadline!, true)}</strong>
                </p>
                {c.snippet && <p className="mt-1 text-sm text-navy/75">Their page says: &ldquo;{c.snippet}&rdquo;</p>}
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <form action={applyFoundDates}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="opens" value={c.found_opens ?? ""} />
                    <input type="hidden" name="deadline" value={c.found_deadline!} />
                    <SubmitButton className="rounded-full bg-teal px-5 py-2 text-sm font-bold text-white hover:opacity-90">
                      Use these dates<span className="sr-only"> for {s.title}</span>
                    </SubmitButton>
                  </form>
                  {externalUrl(s.link) && (
                    <a href={externalUrl(s.link)!} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-navy underline">
                      Check their page<span className="sr-only"> for {s.title} (opens in a new tab)</span>
                    </a>
                  )}
                  <form action={ignoreFoundDates}>
                    <input type="hidden" name="id" value={s.id} />
                    <button className="text-sm font-bold text-pink hover:underline">Ignore<span className="sr-only"> the dates found for {s.title}</span></button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2 className="mb-3 text-lg text-navy">Add a scholarship</h2>
      <form action={createScholarship} className="mb-8 grid gap-3 rounded-2xl border border-black/5 bg-white p-6 shadow-sm md:grid-cols-2">
        <Fields extras={extras} />
        <SubmitButton className="w-fit rounded-full bg-orange px-6 py-2 text-sm font-bold text-white hover:opacity-90 md:col-span-2" pendingText="Adding…" doneText="✓ Added">
          Add scholarship
        </SubmitButton>
      </form>

      <h2 className="mb-3 text-lg text-navy">On the site ({rows.length})</h2>
      <div className="flex flex-col gap-3">
        {rows.map((s) => {
          const now = readScholarship(s, today);
          return (
            <details key={s.id} className="rounded-xl border border-black/5 bg-white p-4 shadow-sm">
              <summary className="cursor-pointer">
                <span className="font-bold text-navy">{s.title}</span>
                <span className="ml-3 text-sm text-navy/75">
                  {!now
                    ? "Deadline passed, hidden"
                    : now.deadline
                      ? `Due ${now.guess ? "around " : ""}${shortDate(now.deadline, true)}${now.guess ? " (last year's date)" : ""}`
                      : "No deadline"}
                </span>
              </summary>
              <form key={JSON.stringify(s)} action={updateScholarship} className="mt-4 grid gap-3 border-t border-black/5 pt-4 md:grid-cols-2">
                <input type="hidden" name="id" value={s.id} />
                <Fields s={s} extras={extras} />
                <SubmitButton className="w-fit rounded-full bg-navy px-6 py-2 text-sm font-bold text-white hover:opacity-90 md:col-span-2">
                  Save changes<span className="sr-only"> to {s.title}</span>
                </SubmitButton>
              </form>
              <form action={deleteScholarship} className="mt-3 border-t border-black/5 pt-3">
                <input type="hidden" name="id" value={s.id} />
                <button className="text-sm font-bold text-pink hover:underline">Delete<span className="sr-only"> {s.title}</span></button>
              </form>
            </details>
          );
        })}
      </div>
    </div>
  );
}
