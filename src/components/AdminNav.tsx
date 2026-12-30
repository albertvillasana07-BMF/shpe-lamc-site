import Link from "next/link";
import { signout } from "@/app/signout/actions";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/members", label: "Sign-ups" },
  { href: "/admin/directory", label: "Members Page" },
  { href: "/admin/board", label: "Board" },
  { href: "/admin/intern-applications", label: "Intern Applications" },
  { href: "/admin/interns", label: "InternSHPEs" },
  { href: "/admin/home-highlights", label: "Homepage" },
  { href: "/admin/slideshow", label: "Slideshow" },
  { href: "/admin/settings", label: "Site Content" },
  { href: "/admin/resources", label: "Resources" },
  { href: "/admin/sponsors", label: "Sponsors" },
  { href: "/admin/sponsor-inquiries", label: "Sponsor Inquiries" },
  { href: "/admin/scholarships", label: "Scholarships" },
  { href: "/admin/leaderboards", label: "Leaderboards" },
  { href: "/admin/guide", label: "How-To Guide" },
];

export default function AdminNav({
  isOwner,
  fullName,
}: {
  isOwner: boolean;
  fullName: string | null;
}) {
  return (
    <nav aria-label="Admin" className="border-b border-black/5 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <div className="flex flex-wrap items-center gap-4">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-bold text-navy hover:text-orange"
            >
              {l.label}
            </Link>
          ))}
          {isOwner && (
            <Link
              href="/admin/approvals"
              className="rounded-full bg-pink/10 px-3 py-1 text-sm font-bold text-pink hover:bg-pink/20"
            >
              Approvals
            </Link>
          )}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-navy/70">
            {fullName ?? "Board member"} {isOwner && "· Owner"}
          </span>
          <form action={signout}>
            <button className="font-bold text-navy/70 hover:text-navy">
              Sign Out
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
