import type { Metadata } from "next";
import Link from "next/link";
import BigHeader from "@/components/BigHeader";
import { DISCIPLINES } from "@/components/DisciplineBar";
import { getDirectory } from "@/lib/directory";
import { LOOKS, MAJORS } from "@/lib/majors";

export const metadata: Metadata = {
  title: "Explore majors",
  description: "What nine kinds of engineers do, what they earn, and the jobs and companies to look up.",
};

// Cached and rebuilt at most every 60 minutes, or right away when an admin saves a change.
export const revalidate = 3600;

export default async function MajorsPage() {
  const { everyone } = await getDirectory();
  return (
    <div className="on-dark -mb-16 bg-[#001433] text-[#DCE9F6]">
      <BigHeader title="Pick your major" intro="What you'd work on, what it pays, and the jobs and companies to look up." bg="#001F5B" line="#12377F" />
      <ul className="mx-auto grid max-w-6xl gap-5 px-4 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {MAJORS.map((m) => {
          const { Icon } = DISCIPLINES.find((d) => d.name === m.name)!;
          const look = LOOKS[m.look];
          const names = everyone.filter((p) => p.field === m.slug).map((p) => p.name.split(" ")[0]);
          return (
            <li key={m.slug}>
              <Link
                href={`/majors/${m.slug}`}
                className="flex h-full flex-col gap-3 rounded-3xl p-6 transition-transform hover:-translate-y-1 motion-reduce:hover:transform-none"
                style={{ background: look.hero, color: look.heroText }}
              >
                <Icon size={40} stroke={1.5} aria-hidden="true" />
                <h2 className="mt-auto text-3xl font-extrabold tracking-tight">{m.name}</h2>
                <p className="text-lg font-medium leading-snug">{m.tag}</p>
                {names.length > 0 && <p className="font-bold">Talk to {new Intl.ListFormat("en", { type: "disjunction" }).format([...new Set(names)])}</p>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
