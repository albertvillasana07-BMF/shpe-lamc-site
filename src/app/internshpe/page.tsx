import type { Metadata } from "next";
import Link from "next/link";
import DisciplineBar from "@/components/DisciplineBar";
import ShpeText from "@/components/ShpeText";
import ApplyForm from "@/components/internshpe/ApplyForm";
import BlockStack from "@/components/internshpe/BlockStack";
import css from "@/components/internshpe/internshpe.module.css";
import { INTERNSHPE as I, applicationWindow } from "@/lib/internshpe";

// Rebuilt at most every 60 minutes, so the form opens and closes on time by itself
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "InternSHPE",
  description: `InternSHPE is SHPE LAMC's leadership internship. Train for a seat on the board, ${I.dates}. Apply by ${I.closesLabel}.`,
};

const FACTS = [
  { label: "Dates", value: I.dates },
  { label: "Time", value: I.time },
  { label: "Pay", value: I.pay },
  { label: "Apply by", value: I.closesLabel },
];

const STEPS = [
  { month: "February", title: "Shadow", body: "Learn the role next to the current officer.", bg: "#1A5F9E", edge: "#0F3F6D", ink: "#ffffff" },
  { month: "March", title: "Co-lead", body: "Help run meetings, events and planning.", bg: "#146E6E", edge: "#0A4646", ink: "#ffffff" },
  { month: "April", title: "Lead", body: "Run the role yourself with coaching.", bg: "#FF652F", edge: "#B03A12", ink: "#001433" },
];

const GETS = [
  { strong: "A finished project", rest: " you can talk about in interviews." },
  { strong: "A completion letter", rest: " and a work reference when you finish." },
  { strong: "A resume line:", rest: " Leadership Intern, SHPE at Los Angeles Mission College." },
  { strong: "First in line", rest: ` for the matching ${I.nextBoard} board seat (not guaranteed).` },
];

export default function InternShpePage() {
  return (
    <div className="on-dark -mb-16 bg-[#00141A] text-[#DCE9F6]">
      <section
        className={`${css.grid} overflow-hidden bg-[#00404A] text-white`}
        style={{ "--line": "#125A65" } as React.CSSProperties}
      >
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-16">
          <div className="min-w-0">
            <h1 className="text-[clamp(2.75rem,14vw,4.5rem)] font-extrabold leading-none tracking-tight lg:text-[clamp(4.5rem,7.4vw,6rem)]">
              Intern<span className="text-[#FF7A4A]">SHPE</span>
            </h1>
            <p className="mt-4 text-2xl font-bold leading-tight sm:text-3xl">Learn to run it by running it.</p>
            <p className="mt-4 max-w-xl text-lg text-[#DCE9F6]">
              Our leadership internship. Spend three months training for a seat on the{" "}
              <ShpeText>SHPE LAMC</ShpeText> board. You will run meetings, plan events and manage real
              money, with an officer next to you.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#apply"
                className={`${css.push} rounded-full bg-orange-bright px-7 py-3.5 font-bold text-navy shadow-[0_6px_0_#B9542E]`}
              >
                See open roles
              </a>
              <Link
                href="/internshpe/meet"
                className="rounded-full border-2 border-[#7FB2DE] px-6 py-3 font-semibold text-white hover:bg-white/10"
              >
                Meet the InternSHPEs
              </Link>
            </div>
          </div>
          <BlockStack />
        </div>
      </section>
      <DisciplineBar />

      <section aria-label="Quick facts" className="bg-[#00262D]">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-7 md:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.label}>
              <dt className="text-[15px] text-[#A9D3D3]">{f.label}</dt>
              <dd className="text-lg font-bold text-white">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <ApplyForm status={applicationWindow()}>
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl">
            You go from watching to leading
          </h2>
          <ol className="mt-9 grid items-end gap-7 md:grid-cols-3 md:gap-4">
            {STEPS.map((s, i) => (
              <li
                key={s.month}
                className="flex flex-col rounded-[26px] p-7"
                style={{ background: s.bg, color: s.ink, boxShadow: `0 10px 0 ${s.edge}`, minHeight: 176 + i * 34 }}
              >
                <span className="font-semibold">{s.month}</span>
                <h3 className="text-3xl font-extrabold">{s.title}</h3>
                <p className="mt-1">{s.body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-20 grid gap-8 md:grid-cols-[2fr_3fr]">
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl">
              What you leave with
            </h2>
            <ul className="flex flex-col gap-4 text-lg sm:text-xl">
              {GETS.map((g) => (
                <li key={g.strong}>
                  <strong className="text-[#6FDCD3]">{g.strong}</strong>
                  {g.rest}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </ApplyForm>
    </div>
  );
}
