"use client";

import { useState } from "react";
import { IconExternalLink, IconFileText } from "@tabler/icons-react";
import { chip, darkField } from "@/components/ui";

export type Resource = { id: string; title: string; text: string; group: string; url: string; download?: string | null };

export default function ResourceFinder({ list }: { list: Resource[] }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<string | null>(null);
  const words = q.trim().toLowerCase().split(/\s+/);
  const hits = list.filter((r) => (!group || r.group === group) && words.every((w) => `${r.title} ${r.text} ${r.group}`.toLowerCase().includes(w)));
  const groups = [...new Set(list.map((r) => r.group))];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12">
      <label className="block font-semibold text-white">
        Search
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Transfer, calculus, FAFSA" className={`${darkField} !min-h-[58px] !text-lg`} />
      </label>
      <div role="group" aria-label="Topic" className="mt-5 flex flex-wrap gap-2.5">
        <button type="button" aria-pressed={!group} onClick={() => setGroup(null)} className={chip(!group)}>All</button>
        {groups.map((g) => <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(group === g ? null : g)} className={chip(group === g)}>{g}</button>)}
      </div>
      <p role="status" className="mt-6 text-lg">{hits.length === 1 ? "1 thing" : `${hits.length} things`}</p>
      {groups.filter((g) => hits.some((r) => r.group === g)).map((g) => (
        <section key={g} aria-label={g} className="pt-9">
          <h2 className="mb-5 text-[clamp(1.9rem,4vw,2.75rem)] font-extrabold leading-tight tracking-tight text-white">{g}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hits.filter((r) => r.group === g).map((r) => (
              <li key={r.id} className="flex flex-col rounded-3xl bg-[#0B2C6B] p-6">
                {r.download !== undefined ? <IconFileText size={30} aria-hidden="true" className="text-[#FF8A5E]" /> : <IconExternalLink size={30} aria-hidden="true" className="text-[#FF8A5E]" />}
                <h3 className="mt-3 text-[22px] leading-tight">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-white underline decoration-2 underline-offset-4 hover:text-gold">
                    {r.title}<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </h3>
                <p className="mt-2">{r.text}</p>
                {r.download && <a href={r.download} className="mt-2 inline-flex min-h-11 items-center font-bold text-[#9CCBEF] underline underline-offset-4">Download<span className="sr-only"> {r.title}</span></a>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {hits.length === 0 && <p className="mt-6 text-2xl text-white">Nothing matches that. Try another word.</p>}
    </div>
  );
}
