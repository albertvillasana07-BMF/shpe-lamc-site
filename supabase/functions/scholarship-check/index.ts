// Runs every Monday (set up in migration 009). Visits each scholarship's own
// website and writes down any new dates it finds. It never changes what
// students see: a board member confirms the dates with one click in Admin.
import { createClient } from "npm:@supabase/supabase-js@2";
import { findDates, pageText } from "./dates.ts";

Deno.serve(async () => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // Someone calling this over and over shouldn't hammer the scholarship sites
  const recent = new Date(Date.now() - 6 * 3_600_000).toISOString();
  const { count } = await db.from("scholarship_checks").select("*", { count: "exact", head: true }).gt("checked_at", recent);
  if (count) return Response.json({ skipped: "Checked in the last 6 hours" });

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
  const { data: rows } = await db.from("scholarships").select("id, title, link, opens, deadline").like("link", "https://%").limit(60);
  const { data: old } = await db.from("scholarship_checks").select("scholarship_id, found_deadline, found_opens, ignored");

  const report = await Promise.all((rows ?? []).map(async (s) => {
    let found = { deadline: null as string | null, opens: null as string | null, snippet: null as string | null };
    let ok = false;
    try {
      const res = await fetch(s.link, { signal: AbortSignal.timeout(12_000), headers: { "User-Agent": "SHPE-LAMC scholarship checker (student club, weekly)" } });
      ok = res.ok;
      if (ok) found = findDates(pageText((await res.text()).slice(0, 1_500_000)), today);
    } catch { /* site down or slow: try again next week */ }

    const before = old?.find((o) => o.scholarship_id === s.id);
    const same = before?.found_deadline === found.deadline && before?.found_opens === found.opens;
    await db.from("scholarship_checks").upsert({
      scholarship_id: s.id,
      checked_at: new Date().toISOString(),
      ok,
      // A failed visit keeps whatever was found last time
      found_opens: ok ? found.opens : before?.found_opens ?? null,
      found_deadline: ok ? found.deadline : before?.found_deadline ?? null,
      ...(ok ? { snippet: found.snippet?.slice(0, 300) ?? null } : {}),
      ignored: ok && !same ? false : before?.ignored ?? false,
    });
    return { title: s.title, ok, ...found };
  }));
  return Response.json(report);
});
