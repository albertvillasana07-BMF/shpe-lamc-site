import { MAJORS } from "@/lib/majors";

export type NavLink = { href: string; label: string; note?: string };
export type NavItem = { label: string; href: string } | { label: string; links: NavLink[]; wide?: boolean };

/** The menu. A section with "links" gets a dropdown, one with "href" goes straight there. */
export const NAV: NavItem[] = [
  {
    label: "About",
    links: [
      { href: "/contact", label: "Meet the Board", note: "Who's running it this year" },
      { href: "/alumni", label: "Past Boards and Alumni", note: "Who built it, where they went" },
    ],
  },
  { label: "Events", href: "/events" },
  {
    label: "InternSHPE",
    links: [
      { href: "/internshpe", label: "Open Roles", note: "Six roles, February to April" },
      { href: "/internshpe/meet", label: "Meet the InternSHPEs", note: "The next board in training" },
    ],
  },
  {
    label: "Members",
    links: [
      { href: "/join", label: "Join SHPE LAMC", note: "Sign up in a minute" },
      { href: "/members", label: "Find Members", note: "Search by name or major" },
      { href: "/members/add", label: "Add Yourself", note: "Get your own badge" },
    ],
  },
  {
    label: "Majors",
    wide: true,
    links: [...MAJORS.map((m) => ({ href: `/majors/${m.slug}`, label: m.name })), { href: "/majors", label: "See all nine majors" }],
  },
  {
    label: "Resources",
    links: [
      { href: "/scholarships", label: "Scholarships", note: "Money for school" },
      { href: "/resources", label: "Files and Links", note: "Study and career help" },
    ],
  },
  { label: "Sponsors", href: "/sponsors" },
];
