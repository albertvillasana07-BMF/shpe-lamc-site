import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { INTERN_ROLES } from "@/lib/internshpe";
import type { InternRow } from "@/lib/types";
import InternForm from "./InternForm";

export const metadata: Metadata = { title: "Edit InternSHPEs" };

export default async function AdminInternsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("interns").select("*");
  const rows = (data ?? []) as InternRow[];

  return (
    <div>
      <h1 className="mb-2 text-2xl font-extrabold text-navy">InternSHPEs</h1>
      <p className="mb-6 text-sm text-navy/80">
        Open a role, fill it in, then check &ldquo;Show them on the page.&rdquo; Get their okay on the photo first.{" "}
        <Link href="/internshpe/meet" className="font-semibold text-orange underline">See the page</Link>
      </p>
      {error ? (
        <p role="alert" className="rounded-xl bg-pink/10 p-4 font-semibold text-pink">
          The interns table isn&apos;t set up yet. Run supabase/migrations/006_internshpe.sql in Supabase.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {INTERN_ROLES.map((r) => {
            const intern = rows.find((x) => x.role === r.key) ?? null;
            return (
              <details key={r.key} className="rounded-xl border border-black/5 bg-white p-4 shadow-sm">
                <summary className="cursor-pointer">
                  <span className="font-bold text-navy">{r.name}</span>
                  <span className="ml-3 text-sm text-navy/70">
                    {intern?.is_live ? `${intern.full_name}, showing on the page` : intern?.full_name ? `${intern.full_name}, not showing yet` : "Could be you"}
                  </span>
                </summary>
                {/* The key makes the form pick up fresh values after a save or reset */}
                <InternForm key={intern?.updated_at ?? "new"} role={r.key} roleLabel={r.name} intern={intern} />
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}
