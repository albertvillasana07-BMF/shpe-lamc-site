import { googleCalendarUrl } from "@/lib/eventCalendar";
import { externalUrl } from "@/lib/externalUrl";
import { NEXT_BIG_EVENT } from "@/lib/nextBigEvent";
import type { EventRow } from "@/lib/types";

export const EVENT_TYPES = [
  { key: "shpe", label: "SHPE", color: "#FF652F", ink: "#001433" },
  { key: "career", label: "STEM, career and transfer", color: "#72A9BE", ink: "#001433" },
  { key: "campus", label: "Around campus", color: "#0070C0", ink: "#ffffff" },
  { key: "sports", label: "Sports and arts", color: "#146E6E", ink: "#ffffff" },
  { key: "dates", label: "Holidays and deadlines", color: "#D33A02", ink: "#ffffff" },
] as const;
export type EventType = (typeof EVENT_TYPES)[number]["key"];

export type TidyEvent = {
  id: string;
  title: string;
  type: EventType;
  text: string;
  place: string;
  image: string | null;
  link: string | null;
  /** The same event on several days shows up once with all its dates */
  dates: { id: string; day: string | null; time: string; google: string | null; ics: string | null }[];
};

/**
 * Events pulled from LAMC's calendar come in like "6:00 pm - Basketball game" or
 * "Learn more about X happening Monday, July 5, 2027 from All Day". This cleans them up.
 */
export function tidyTitle(raw: string, time: string | null) {
  let title = raw.trim();
  let when = time?.trim() ?? "";
  const long = title.match(/^Learn more about (.+?) happening .*? from (.+)$/i);
  if (long) {
    title = long[1];
    when ||= long[2];
  }
  const short = title.match(/^(\d{1,2}(?::\d{2})?\s*[ap]\.?m\.?|all day)\s*[-–]\s*(.+)$/i);
  if (short) {
    title = short[2];
    when ||= short[1];
  }
  when = when.replace(/^all day$/i, "").replace(/\s*([ap])\.?m\.?/gi, (_, l) => ` ${l.toUpperCase()}M`).replace(":00 ", " ");
  return { title, time: when };
}

function typeOf(title: string, link: string | null): EventType {
  const t = title.toLowerCase();
  if (/shpe/.test(t) || !/lamc\.edu|lamission\.edu/.test(link ?? "")) return "shpe";
  if (/holiday|observed|non-instructional|enrollment|last day|first day|deadline|finals|commencement/.test(t)) return "dates";
  if (/basketball|soccer|baseball|softball|volleyball|golf|cross country| vs\.? |theat|sylmar sonata|concert|screening|gallery|exhibit|dance/.test(t)) return "sports";
  if (/stem|engineer|math|science|mesa|career|job|intern|transfer|admission|csu|uc |ucla|university|workshop|scholar|financial/.test(t)) return "career";
  return "campus";
}

export function tidyEvents(rows: EventRow[], today: string): { upcoming: TidyEvent[]; past: TidyEvent[] } {
  const make = (list: EventRow[], future: boolean) => {
    const groups = new Map<string, TidyEvent>();
    for (const e of list) {
      const { title, time } = tidyTitle(e.title, e.event_time);
      const clean = { ...e, title, event_time: time || null };
      const date = {
        id: e.id,
        day: e.event_date,
        time,
        google: future ? googleCalendarUrl(clean) : null,
        ics: future && e.event_date && e.id !== "next" ? `/events/${e.id}/ics` : null,
      };
      const key = title.toLowerCase();
      const found = groups.get(key);
      if (found) found.dates.push(date);
      else {
        const link = externalUrl(e.link_url);
        groups.set(key, { id: e.id, title, type: typeOf(title, link), text: e.description ?? "", place: e.location ?? "", image: e.image_url, link, dates: [date] });
      }
    }
    return [...groups.values()];
  };

  const byDate = [...rows].sort((a, b) => (a.event_date ?? "9999").localeCompare(b.event_date ?? "9999"));
  // Pin the next big event if nobody has added it yet
  const has = rows.some((r) => r.title.toLowerCase().includes(NEXT_BIG_EVENT.name.toLowerCase()) && (r.event_date ?? "") >= today);
  if (!has && NEXT_BIG_EVENT.day >= today) {
    byDate.push({ id: "next", title: NEXT_BIG_EVENT.name, description: NEXT_BIG_EVENT.text, event_date: NEXT_BIG_EVENT.day, event_time: null, location: null, created_by: null, created_at: "", image_url: null, bg_color: null, link_url: null });
    byDate.sort((a, b) => (a.event_date ?? "9999").localeCompare(b.event_date ?? "9999"));
  }
  return {
    upcoming: make(byDate.filter((e) => !e.event_date || e.event_date >= today), true),
    past: make(byDate.filter((e) => e.event_date && e.event_date < today).reverse(), false),
  };
}
