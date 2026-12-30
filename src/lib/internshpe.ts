import { todayInLA } from "@/lib/dates";

/**
 * Everything about InternSHPE that changes from year to year lives here.
 * Next year: update the dates and labels below, and the page follows.
 */
export const INTERNSHPE = {
  term: "spring 2027",
  dates: "Feb 1 to Apr 30, 2027",
  time: "3 to 5 hours a week",
  pay: "Unpaid",
  nextBoard: "2027–28",
  // The form only accepts applications between these two days (Los Angeles time)
  opens: "2027-01-04",
  closes: "2027-01-22",
  opensLabel: "Monday, January 4",
  closesLabel: "Friday, January 22",
  interviews: "January 25 to 29",
  starts: "February 1",
};

const ORANGE = { main: "#C8451F", dark: "#7E2A11" };
const BLUE = { main: "#1F6FB5", dark: "#0F3F6D" };
const TEAL = { main: "#146E6E", dark: "#0A4646" };

export const INTERN_ROLES = [
  { key: "president", name: "President", team: "Leadership", does: "Run meetings, set goals and lead a team.", color: ORANGE },
  { key: "vice-president", name: "Vice President", team: "Leadership", does: "Plan events and keep projects on track.", color: BLUE },
  { key: "treasurer", name: "Treasurer", team: "Operations", does: "Build budgets, plan fundraisers and track money.", color: TEAL },
  { key: "secretary", name: "Secretary", team: "Operations", does: "Handle agendas, minutes, records and emails.", color: TEAL },
  { key: "social-media-manager", name: "Social Media Manager", team: "Media", does: "Run the content calendar and approve posts.", color: ORANGE },
  { key: "social-media-marketer", name: "Social Media Marketer", team: "Media", does: "Create posts and flyers that grow our reach.", color: BLUE },
] as const;

export type InternRole = (typeof INTERN_ROLES)[number];

export function roleName(key: string | null) {
  return INTERN_ROLES.find((r) => r.key === key)?.name ?? "";
}

export function applicationWindow(): "before" | "open" | "closed" {
  const today = todayInLA();
  if (today < INTERNSHPE.opens) return "before";
  if (today > INTERNSHPE.closes) return "closed";
  return "open";
}
