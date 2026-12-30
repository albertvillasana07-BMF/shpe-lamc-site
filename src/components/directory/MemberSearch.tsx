"use client";

import Link from "next/link";
import { useState } from "react";
import { DISCIPLINES } from "@/components/DisciplineBar";
import PersonCard from "@/components/directory/PersonCard";
import type { Person } from "@/lib/directory";
import { FIELDS } from "@/lib/majors";

const PANEL = [
  { bg: "#D33A02", fg: "#ffffff" },
  { bg: "#FF652F", fg: "#001433" },
  { bg: "#72A9BE", fg: "#001433" },
  { bg: "#0070C0", fg: "#ffffff" },
];
const field = "mt-1.5 min-h-[58px] w-full rounded-xl border-[1.5px] !border-[#7FBFC0] bg-[#01171A] px-3.5 text-lg font-normal text-white placeholder:!text-[#A9D3D3]";

export default function MemberSearch({ people, colors }: { people: Person[]; colors: { main: string; dark: string }[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("All");
  const [major, setMajor] = useState("all");

  const words = q.trim().toLowerCase().split(/\s+/);
  const hits = people.filter((p) => {
    const text = `${p.name} ${p.role} ${p.major} ${p.nowAt} ${p.kind}`.toLowerCase();
    return (kind === "All" || p.kind === kind) && (major === "all" || p.field === major) && words.every((w) => text.includes(w));
  });
  const searching = q.trim() !== "" || kind !== "All";

  const groups = FIELDS.map((f, i) => ({ ...f, look: PANEL[i % 4], people: hits.filter((p) => p.field === f.key) }));
  const full = groups.filter((g) => g.people.length > 0);
  const empty = searching ? [] : groups.filter((g) => g.people.length === 0 && (major === "all" || major === g.key));

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12">
      <div role="search" aria-label="Members" className="flex flex-wrap gap-4">
        <label className="flex-[3_1_280px] font-semibold text-white">
          Search
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, major or role" className={field} />
        </label>
        <label className="flex-[1_1_200px] font-semibold text-white">
          Show
          <select value={kind} onChange={(e) => setKind(e.target.value)} className={field}>
            <option value="All">Everyone</option>
            <option value="Board">Board</option>
            <option value="Member">Members</option>
            <option value="Alumni">Past boards and alumni</option>
          </select>
        </label>
      </div>

      <div role="group" aria-label="Filter by major" className="mt-5 flex flex-wrap gap-2.5">
        {[{ key: "all", label: "All majors" }, ...FIELDS].map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={major === f.key}
            onClick={() => setMajor(f.key)}
            className={`min-h-11 rounded-full border-2 border-[#5FB3B3] px-4 font-semibold ${major === f.key ? "bg-white text-[#001433]" : "text-white"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <p role="status" className="my-6 text-lg">{hits.length === 1 ? "1 person" : `${hits.length} people`}</p>

      <div className="flex flex-col gap-10">
        {full.map((g) => {
          const Icon = DISCIPLINES.find((d) => d.name === g.label)?.Icon;
          return (
            <section key={g.key} aria-label={g.label} className="grid gap-6 lg:grid-cols-[250px_1fr]">
              <div className="flex flex-col gap-3 rounded-3xl p-6" style={{ background: g.look.bg, color: g.look.fg }}>
                {Icon && <Icon size={44} stroke={1.5} aria-hidden="true" />}
                <h2 className="mt-auto text-[32px] font-extrabold leading-tight tracking-tight">{g.label}</h2>
                <p className="font-semibold">{g.people.length === 1 ? "1 person" : `${g.people.length} people`}</p>
              </div>
              <ul className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
                {g.people.map((p, i) => (
                  <li key={p.id}><PersonCard person={p} color={colors[i % colors.length]} /></li>
                ))}
                {!searching && (
                  <li>
                    <Link href="/members/add" className="flex min-h-[150px] h-full flex-col items-center justify-center rounded-3xl border-[2.5px] border-dashed border-[#5FB3B3] p-4 text-center text-white hover:bg-white/5">
                      <strong className="text-[26px]">You?</strong>
                      <span>Add yourself<span className="sr-only"> to {g.label}</span></span>
                    </Link>
                  </li>
                )}
              </ul>
            </section>
          );
        })}
      </div>

      {empty.length > 0 && (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {empty.map((g) => (
            <li key={g.key}>
              <Link href="/members/add" className="flex min-h-24 items-center justify-between gap-3 rounded-3xl p-5 hover:-translate-y-0.5" style={{ background: g.look.bg, color: g.look.fg }}>
                <strong className="text-2xl tracking-tight">{g.label}</strong>
                <span className="text-right font-semibold">Nobody yet.<br />Be the first</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {full.length === 0 && empty.length === 0 && (
        <p className="text-2xl">Nobody matches that yet. Try another name or major.</p>
      )}
    </div>
  );
}
