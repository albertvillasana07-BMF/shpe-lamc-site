import type { ScholarshipRow } from "@/lib/types";

/**
 * Figures out where each scholarship is in its year, so nobody has to move
 * them around by hand. A yearly one whose deadline passed rolls to next year
 * by itself, marked as "around" until someone confirms the new dates.
 */
export type Scholarship = {
  id: string;
  title: string;
  amount: string;
  description: string;
  eligibility: string;
  link: string | null;
  tags: string[];
  status: "open" | "soon" | "later" | "check";
  opens: string | null;
  deadline: string | null;
  /** Dates are last year's moved forward, not announced yet */
  guess: boolean;
  daysLeft: number | null;
  daysToOpen: number | null;
};

export const TAGS = [
  { key: "transfer", label: "Transferring" },
  { key: "stem", label: "STEM majors" },
  { key: "any-major", label: "Any major" },
  { key: "hispanic", label: "Hispanic or Latino" },
  { key: "lamc", label: "LAMC and local" },
  { key: "shpe", label: "SHPE members" },
];

const DAY = 86_400_000;
const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

function addYears(date: string | null, years: number) {
  if (!date) return null;
  // Feb 29 becomes Feb 28 in a regular year
  const next = `${Number(date.slice(0, 4)) + years}${date.slice(4)}`;
  return next.endsWith("-02-29") && new Date(next).getUTCDate() !== 29 ? next.replace("-29", "-28") : next;
}

export function readScholarship(s: ScholarshipRow, today: string): Scholarship | null {
  let opens = s.opens ?? null;
  let deadline = s.deadline;
  let guess = false;

  if (deadline && deadline < today) {
    if (!s.repeats_yearly) return null;
    let years = 1;
    while (addYears(s.deadline, years)! < today) years++;
    opens = addYears(opens, years);
    deadline = addYears(s.deadline, years);
    guess = true;
  }

  const daysLeft = deadline ? days(today, deadline) : null;
  const daysToOpen = opens && opens > today ? days(today, opens) : null;
  let status: Scholarship["status"];
  if (!deadline && !opens) status = "check";
  else if (daysToOpen !== null) status = daysToOpen <= 60 ? "soon" : "later";
  // Last year's dates can't prove it's open, so a guess never says "open now"
  else if (guess) status = daysLeft! <= 120 ? "soon" : "later";
  else status = "open";

  return {
    id: s.id,
    title: s.title,
    amount: s.amount ?? "",
    description: s.description ?? "",
    eligibility: s.eligibility ?? "",
    link: s.link,
    tags: s.tags ?? [],
    status,
    opens,
    deadline,
    guess,
    daysLeft,
    daysToOpen,
  };
}

const ORDER = { open: 0, soon: 1, check: 2, later: 3 };

export function readScholarships(rows: ScholarshipRow[], today: string) {
  return rows
    .map((r) => readScholarship(r, today))
    .filter((s): s is Scholarship => s !== null)
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || (a.opens ?? a.deadline ?? "9").localeCompare(b.opens ?? b.deadline ?? "9"));
}

export function shortDate(d: string, year = false) {
  return new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC", ...(year ? { year: "numeric" } : {}) });
}
