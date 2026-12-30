"use client";

import { useEffect, useState } from "react";
import { IconCalendarPlus, IconStar, IconStarFilled } from "@tabler/icons-react";
import { chip, darkField } from "@/components/ui";
import { TAGS, shortDate, type Scholarship } from "@/lib/scholarships";

const SAVED = "shpe-saved-scholarships";
const GROUPS = [
  { key: "open", title: "Open right now", color: "#FF652F", ink: "#001433" },
  { key: "soon", title: "Coming up", color: "#72A9BE", ink: "#001433" },
  { key: "check", title: "Check their site for dates", color: "#146E6E", ink: "#ffffff" },
  { key: "later", title: "Later this year", color: "#0063B0", ink: "#ffffff" },
] as const;

function when(s: Scholarship) {
  const about = s.guess ? "around " : "";
  if (s.status === "check") return "Dates are on their site";
  if (s.status === "open") {
    if (!s.deadline) return "Open now";
    if (s.daysLeft === 0) return "Last day is today";
    return `${s.daysLeft} ${s.daysLeft === 1 ? "day" : "days"} left`;
  }
  if (s.opens && s.daysToOpen !== null) return `Opens ${about}${shortDate(s.opens)}`;
  return `Due ${about}${shortDate(s.deadline!)}`;
}

/** Puts the deadline (or the opening day) on their Google Calendar */
function calendarLink(s: Scholarship) {
  const day = s.daysToOpen !== null ? s.opens : s.deadline;
  if (!day) return null;
  const next = new Date(Date.parse(day) + 86_400_000).toISOString().slice(0, 10);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${s.title}: ${s.daysToOpen !== null ? "applications open" : "deadline"}${s.guess ? " (check the date)" : ""}`,
    dates: `${day.replaceAll("-", "")}/${next.replaceAll("-", "")}`,
    details: s.link ?? "",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export default function ScholarshipFinder({ list }: { list: Scholarship[] }) {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [onlySaved, setOnlySaved] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);

  // Stars stay on this device only
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        setSaved(JSON.parse(localStorage.getItem(SAVED) ?? "[]"));
      } catch {}
    }, 0);
    return () => clearTimeout(t);
  }, []);
  function star(id: string) {
    const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(SAVED, JSON.stringify(next));
    } catch {}
  }

  const words = q.trim().toLowerCase().split(/\s+/);
  const hits = list.filter((s) => {
    const text = `${s.title} ${s.description} ${s.eligibility} ${s.amount}`.toLowerCase();
    return (!tag || s.tags.includes(tag)) && (!onlySaved || saved.includes(s.id)) && words.every((w) => text.includes(w));
  });
  const tags = TAGS.filter((t) => list.some((s) => s.tags.includes(t.key)));

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12">
      <label className="block font-semibold text-white">
        Search
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, major, FAFSA, DACA" className={`${darkField} !min-h-[58px] !text-lg`} />
      </label>
      <div role="group" aria-label="Who it's for" className="mt-5 flex flex-wrap gap-2.5">
        <button type="button" aria-pressed={!tag && !onlySaved} onClick={() => { setTag(null); setOnlySaved(false); }} className={chip(!tag && !onlySaved)}>All</button>
        {tags.map((t) => (
          <button key={t.key} type="button" aria-pressed={tag === t.key} onClick={() => setTag(tag === t.key ? null : t.key)} className={chip(tag === t.key)}>
            {t.label}
          </button>
        ))}
        <button type="button" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)} className={chip(onlySaved)}>
          Starred ({saved.filter((id) => list.some((s) => s.id === id)).length})
        </button>
      </div>
      <p role="status" className="mt-6 text-lg">{hits.length === 1 ? "1 scholarship" : `${hits.length} scholarships`}</p>

      {GROUPS.map((g) => {
        const items = hits.filter((s) => s.status === g.key);
        if (items.length === 0) return null;
        return (
          <section key={g.key} aria-label={g.title} className="pt-10">
            <h2 className="mb-5 text-[clamp(1.9rem,4vw,2.75rem)] font-extrabold leading-tight tracking-tight text-white">{g.title}</h2>
            <ul className="grid gap-5 md:grid-cols-2">
              {items.map((s) => {
                const on = saved.includes(s.id);
                const cal = calendarLink(s);
                return (
                  <li key={s.id} className="flex flex-col overflow-hidden rounded-[26px] bg-[#0B2C6B]">
                    <div className="flex items-center justify-between gap-3 py-2 pl-6 pr-3" style={{ background: g.color, color: g.ink }}>
                      <p className="text-lg font-bold">{when(s)}</p>
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-label={`Star ${s.title}`}
                        onClick={() => star(s.id)}
                        className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-black/10 focus-visible:!outline-current"
                      >
                        {on ? <IconStarFilled aria-hidden="true" /> : <IconStar aria-hidden="true" />}
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-[26px] font-extrabold leading-tight text-[#FF8A5E]">{s.amount === "Varies" ? "Amount varies" : s.amount}</p>
                      <h3 className="mt-1 text-2xl leading-tight text-white">{s.title}</h3>
                      <p className="mt-3">{s.description}</p>
                      {s.eligibility && (
                        <details className="mt-3">
                          <summary className="cursor-pointer py-1.5 font-bold text-[#9CCBEF]">Can I apply?<span className="sr-only"> {s.title}</span></summary>
                          <p className="mt-1">{s.eligibility}</p>
                        </details>
                      )}
                      {s.guess && (
                        <p className="mt-3 text-[15px] text-[#B9CBE6]">
                          Based on last year{s.deadline ? ` (due ${shortDate(s.deadline)})` : ""}. The new dates aren&apos;t confirmed yet.
                        </p>
                      )}
                      {!s.guess && s.deadline && <p className="mt-3 font-semibold text-white">Due {shortDate(s.deadline, true)}</p>}
                      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
                        {s.link && (
                          <a href={s.link} target="_blank" rel="noopener noreferrer" className="rounded-full bg-orange-bright px-6 py-3 font-bold text-[#001433]">
                            {s.status === "open" ? "Apply" : "See the details"}<span className="sr-only"> for {s.title} (opens in a new tab)</span>
                          </a>
                        )}
                        {cal && (
                          <a href={cal} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-1.5 font-bold text-white underline underline-offset-4">
                            <IconCalendarPlus size={20} aria-hidden="true" />
                            Remind me<span className="sr-only"> about {s.title}: adds it to Google Calendar (opens in a new tab)</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {hits.length === 0 && (
        <p className="mt-6 text-2xl text-white">
          {onlySaved ? "Nothing starred yet. Tap the star on one you like." : list.length === 0 ? "We're adding scholarships right now. Check back soon." : "Nothing matches that. Try another word."}
        </p>
      )}
    </div>
  );
}
