import { createPublicClient } from "@/lib/supabase/public";
import { todayInLA } from "@/lib/dates";
import { externalUrl } from "@/lib/externalUrl";
import { portrait } from "@/lib/portraits";
import { majorLabel } from "@/lib/majors";
import type { BoardMemberRow, DirectoryPersonRow } from "@/lib/types";

export type Person = {
  id: string;
  name: string;
  kind: "Board" | "Member" | "Alumni";
  /** A major's slug, or "other" */
  field: string;
  major: string;
  role: string;
  years: string;
  nowAt: string;
  bio: string;
  linkedin: string | null;
  photo: string | null;
};

export const COLORS = [
  { main: "#C8451F", dark: "#7E2A11" },
  { main: "#1F6FB5", dark: "#0F3F6D" },
  { main: "#146E6E", dark: "#0A4646" },
];

/** "2026–27" from July 2026 through June 2027 */
export function boardYear() {
  const [y, m] = todayInLA().split("-").map(Number);
  const start = m >= 7 ? y : y - 1;
  return `${start}–${String(start + 1).slice(2)}`;
}

/** The current board and everyone the board has approved */
export async function getDirectory() {
  const supabase = createPublicClient();
  const [{ data: boardData }, { data: peopleData }] = await Promise.all([
    supabase.from("board_members").select("*").order("sort_order", { ascending: true }),
    supabase.from("directory_people").select("*").order("created_at", { ascending: true }),
  ]);

  const board: Person[] = ((boardData ?? []) as BoardMemberRow[]).map((m) => ({
    id: m.id,
    name: m.full_name,
    kind: "Board",
    field: m.field ?? "other",
    major: majorLabel(m.field ?? null),
    role: (m.role ?? "").replace(/vice[- ]president/i, "Vice President"),
    years: boardYear(),
    nowAt: "",
    bio: m.about_me ?? "",
    linkedin: externalUrl(m.linkedin_url),
    photo: portrait(m.headshot_url),
  }));

  const people: Person[] = ((peopleData ?? []) as DirectoryPersonRow[]).map((p) => ({
    id: p.id,
    name: p.full_name,
    kind: p.kind === "member" ? "Member" : "Alumni",
    field: p.field,
    major: majorLabel(p.field, p.other_major),
    role: p.kind === "member" ? "" : p.role ?? "",
    years: p.years ?? "",
    nowAt: p.now_at ?? "",
    bio: p.bio ?? "",
    linkedin: externalUrl(p.linkedin_url),
    photo: portrait(p.photo_url),
  }));

  const past = people.filter((p) => p.kind === "Alumni");

  // One card per person: somebody on the board now who also held a role before
  // shows up once, as "President, past Treasurer"
  const same = (a: Person, b: Person) => a.name.trim().toLowerCase() === b.name.trim().toLowerCase();
  const everyone: Person[] = [
    ...board.map((b) => {
      const before = past.filter((p) => same(p, b) && p.role).map((p) => `past ${p.role}`);
      return { ...b, role: [b.role, ...before].filter(Boolean).join(", ") };
    }),
    ...people
      .filter((p) => !board.some((b) => same(p, b)))
      .map((p) => ({ ...p, role: p.kind === "Member" ? "Member" : [p.role || "Alumni", p.years].filter(Boolean).join(" ") })),
  ];

  return { board, past, everyone };
}
