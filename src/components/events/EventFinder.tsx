"use client";

import { useState } from "react";
import { chip, darkField } from "@/components/ui";
import { EVENT_TYPES, type EventType, type TidyEvent } from "@/lib/tidyEvents";

const fmt = (day: string, o: Intl.DateTimeFormatOptions) => new Date(day + "T12:00:00Z").toLocaleDateString("en-US", { timeZone: "UTC", ...o });
const link = "inline-flex min-h-11 items-center font-bold text-[#9CCBEF] underline underline-offset-4";

function Card({ e, past }: { e: TidyEvent; past?: boolean }) {
  const [first, ...more] = e.dates;
  const type = EVENT_TYPES.find((t) => t.key === e.type)!;
  return (
    <li className="overflow-hidden rounded-[26px] bg-[#0B2C6B] sm:flex">
      <div className="flex items-baseline gap-3 px-6 py-4 sm:w-36 sm:shrink-0 sm:flex-col sm:items-center sm:justify-center sm:gap-0 sm:px-3 sm:text-center" style={{ background: type.color, color: type.ink }}>
        {first.day ? (
          <>
            <span className="text-xl font-bold">{fmt(first.day, { month: "short" })}</span>
            <span className="text-5xl font-extrabold leading-none tracking-tight sm:text-6xl">{fmt(first.day, { day: "numeric" })}</span>
            <span className="font-semibold">{fmt(first.day, past ? { year: "numeric" } : { weekday: "long" })}</span>
          </>
        ) : (
          <span className="text-xl font-bold">Date coming</span>
        )}
      </div>
      <div className="min-w-0 flex-1 p-6">
        <p className="font-semibold text-[#B9CBE6]">{[type.label, first.time, e.place].filter(Boolean).join(" · ")}</p>
        <h3 className="mt-1 break-words text-2xl leading-tight text-white">{e.title}</h3>
        {e.text && <p className="mt-2 max-w-2xl">{e.text}</p>}
        {more.length > 0 && (
          <details className="mt-2">
            <summary className="cursor-pointer py-1.5 font-bold text-[#9CCBEF]">{more.length} more {more.length === 1 ? "date" : "dates"}<span className="sr-only"> for {e.title}</span></summary>
            <ul className="mt-1 list-disc pl-5">
              {more.map((d) => <li key={d.id}>{d.day && fmt(d.day, { weekday: "short", month: "short", day: "numeric" })}{d.time && `, ${d.time}`}</li>)}
            </ul>
          </details>
        )}
        {(first.google || first.ics || e.link) && (
          <div className="mt-3 flex flex-wrap gap-x-6">
            {first.google && <a href={first.google} target="_blank" rel="noopener noreferrer" className={link}>Google Calendar<span className="sr-only">: add {e.title} (opens in a new tab)</span></a>}
            {first.ics && <a href={first.ics} className={link}>Apple or Outlook<span className="sr-only"> calendar: add {e.title}</span></a>}
            {e.link && <a href={e.link} target="_blank" rel="noopener noreferrer" className={link}>More info<span className="sr-only"> about {e.title} (opens in a new tab)</span></a>}
          </div>
        )}
      </div>
      {e.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={e.image} alt="" loading="lazy" className="h-52 w-full object-cover sm:h-auto sm:w-56" />
      )}
    </li>
  );
}

export default function EventFinder({ upcoming, past }: { upcoming: TidyEvent[]; past: TidyEvent[] }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState<EventType | null>(null);
  const [showPast, setShowPast] = useState(false);

  const words = q.trim().toLowerCase().split(/\s+/);
  const match = (e: TidyEvent) => (!type || e.type === type) && words.every((w) => `${e.title} ${e.text} ${e.place}`.toLowerCase().includes(w));
  const next = upcoming.filter(match);
  const before = past.filter(match);
  const types = EVENT_TYPES.filter((t) => [...upcoming, ...past].some((e) => e.type === t.key));

  const months: { name: string; events: TidyEvent[] }[] = [];
  for (const e of next) {
    const day = e.dates[0].day;
    const name = day ? fmt(day, { month: "long", year: "numeric" }) : "Date coming soon";
    const last = months.find((m) => m.name === name);
    if (last) last.events.push(e);
    else months.push({ name, events: [e] });
  }
  const h2 = "mb-5 text-[clamp(1.9rem,4vw,2.75rem)] font-extrabold leading-tight tracking-tight text-white";

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12">
      <label className="block font-semibold text-white">
        Search
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Transfer, basketball, workshop" className={`${darkField} !min-h-[58px] !text-lg`} />
      </label>
      <div role="group" aria-label="Kind of event" className="mt-5 flex flex-wrap gap-2.5">
        <button type="button" aria-pressed={!type} onClick={() => setType(null)} className={chip(!type)}>Everything</button>
        {types.map((t) => (
          <button key={t.key} type="button" aria-pressed={type === t.key} onClick={() => setType(type === t.key ? null : t.key)} className={chip(type === t.key)}>{t.label}</button>
        ))}
      </div>
      <p role="status" className="mt-6 text-lg">{next.length === 1 ? "1 upcoming event" : `${next.length} upcoming events`}</p>

      {months.map((m) => (
        <section key={m.name} aria-label={m.name} className="pt-9">
          <h2 className={h2}>{m.name}</h2>
          <ul className="flex flex-col gap-5">{m.events.map((e) => <Card key={e.id} e={e} />)}</ul>
        </section>
      ))}
      {next.length === 0 && <p className="mt-6 text-2xl text-white">Nothing coming up that matches. Follow our Instagram so you don&apos;t miss the next one.</p>}

      {before.length > 0 && (
        <section aria-label="Past events" className="pt-14">
          <button type="button" aria-expanded={showPast} onClick={() => setShowPast(!showPast)} className="min-h-12 rounded-full border-2 border-white px-6 text-lg font-bold text-white hover:bg-white/10">
            {showPast ? "Hide" : "Show"} past events ({before.length})
          </button>
          {showPast && (
            <>
              <h2 className={`${h2} mt-8`}>Past events</h2>
              <ul className="flex flex-col gap-5" data-no-reveal>{before.map((e) => <Card key={e.id} e={e} past />)}</ul>
            </>
          )}
        </section>
      )}
    </div>
  );
}
