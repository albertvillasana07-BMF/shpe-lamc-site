import type { Metadata } from "next";
import Link from "next/link";
import DisciplineBar from "@/components/DisciplineBar";
import InternBadge from "@/components/internshpe/InternBadge";
import css from "@/components/internshpe/internshpe.module.css";
import { INTERNSHPE, INTERN_ROLES } from "@/lib/internshpe";
import { createPublicClient } from "@/lib/supabase/public";
import type { InternRow } from "@/lib/types";

// Cached and rebuilt at most every 60 minutes, or right away when an admin saves a change.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Meet the InternSHPEs",
  description: "The students training for the next SHPE LAMC board.",
};

export default async function MeetInternShpesPage() {
  // Visitors only get interns the board has turned on (enforced by the database)
  const { data } = await createPublicClient().from("interns").select("*").eq("is_live", true);
  const interns = (data ?? []) as InternRow[];
  const taken = INTERN_ROLES.filter((r) => interns.some((i) => i.role === r.key)).length;
  const open = INTERN_ROLES.length - taken;

  const intro =
    open === INTERN_ROLES.length
      ? `Six spots for ${INTERNSHPE.term}, and every one is open. Flip a badge to see what you would be doing.`
      : open === 0
        ? `The ${INTERNSHPE.term} crew, training for the next board. Flip a badge to get to know them.`
        : `The ${INTERNSHPE.term} crew so far. ${open} ${open === 1 ? "spot is" : "spots are"} still open.`;

  return (
    <div className="on-dark -mb-16 bg-[#1A0904] text-[#F6E4DC]">
      <section
        className={`${css.grid} bg-[#6B1F0A] text-white`}
        style={{ "--line": "#84321A" } as React.CSSProperties}
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <h1 className="text-[clamp(2.4rem,8vw,5.75rem)] font-extrabold leading-[1.1] tracking-tight">
            Meet the Intern<span className="text-[#FF8A5E]">SHPE</span>s
          </h1>
          <p className="mt-4 max-w-xl text-lg text-[#F6E4DC] sm:text-xl">{intro}</p>
        </div>
      </section>
      <DisciplineBar />

      <div className="mx-auto grid max-w-6xl justify-center gap-x-10 gap-y-14 overflow-hidden px-4 pb-24 pt-10 [grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),330px))]">
        {INTERN_ROLES.map((r, i) => (
          <InternBadge key={r.key} role={r} intern={interns.find((x) => x.role === r.key) ?? null} delay={(i % 3) * 0.15} />
        ))}
      </div>

      <section className="bg-orange-bright text-[#001433]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-12">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Want your face up here?</h2>
            <p className="mt-2 text-lg font-medium">See the roles, the dates and what you would be doing.</p>
          </div>
          <Link
            href="/internshpe"
            className={`${css.push} rounded-full bg-[#1A0904] px-7 py-3.5 font-bold text-white shadow-[0_6px_0_#8E3012] focus-visible:!outline-[#001433]`}
          >
            See InternSHPE
          </Link>
        </div>
      </section>
    </div>
  );
}
