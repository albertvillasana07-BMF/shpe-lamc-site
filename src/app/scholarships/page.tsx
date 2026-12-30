import type { Metadata } from "next";
import Link from "next/link";
import BigHeader from "@/components/BigHeader";
import ScholarshipFinder from "@/components/scholarships/ScholarshipFinder";
import { createPublicClient } from "@/lib/supabase/public";
import { todayInLA } from "@/lib/dates";
import { readScholarships } from "@/lib/scholarships";
import type { ScholarshipRow } from "@/lib/types";

// Cached and rebuilt at most every 60 minutes, or right away when an admin saves a change.
export const revalidate = 3600;

export const metadata: Metadata = { title: "Scholarships", description: "Scholarships for LAMC and STEM students, sorted by what's open now." };

const TIPS = [
  ["File your FAFSA first", "Most of these ask for it. Can't file one? Use the California Dream Act Application."],
  ["Write one good essay", "Most prompts ask the same things, so you can reuse it and change a few lines."],
  ["Ask for letters early", "Give your professors two or three weeks and send them your resume."],
];

export default async function ScholarshipsPage() {
  const { data } = await createPublicClient().from("scholarships").select("*");
  const list = readScholarships((data ?? []) as ScholarshipRow[], todayInLA());

  return (
    <div className="on-dark -mb-16 bg-[#001433] text-[17px] text-[#DCE9F6]">
      <BigHeader title="Money for school" intro="Scholarships you can actually apply for from LAMC, sorted by what's open now and what's coming up." bg="#A82E02" line="#BC4A22" />
      <ScholarshipFinder list={list} />
      <section className="bg-[#001F5B]">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-none tracking-tight text-white">Before you apply</h2>
          <div className="mt-9 grid gap-8 md:grid-cols-3">
            {TIPS.map(([title, text]) => (
              <div key={title} data-reveal className="border-t-[5px] border-orange-bright pt-4">
                <h3 className="text-2xl leading-tight text-white">{title}</h3>
                <p className="mt-1.5">{text}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-lg">
            Know one we&apos;re missing? <Link href="/contact#contact" className="font-bold text-white underline underline-offset-4">Tell us</Link> and we&apos;ll add it.
          </p>
        </div>
      </section>
    </div>
  );
}
