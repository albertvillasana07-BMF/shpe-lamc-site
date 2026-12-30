import Link from "next/link";
import Badge from "@/components/Badge";
import { externalUrl } from "@/lib/externalUrl";
import type { InternRole } from "@/lib/internshpe";
import type { InternRow } from "@/lib/types";

/** One InternSHPE's badge. Says "You?" until the board picks someone for the role. */
export default function InternBadge({ role, intern, delay }: { role: InternRole; intern: InternRow | null; delay: number }) {
  const shared = { color: role.color, delay, top: `${role.name} InternSHPE`, photo: intern?.photo_url };

  if (!intern) {
    return (
      <Badge
        {...shared}
        big="You?"
        mark="?"
        title="Could be you"
        subtitle="Open role"
        flipLabel={`Flip the ${role.name} badge to see the role`}
        flipBackLabel={`Flip back the ${role.name} badge`}
        backTitle="Could be you"
        backLine={`${role.name} InternSHPE`}
        link={<Link href="/internshpe#apply" className="py-2.5 font-bold underline">Apply for this role</Link>}
      >
        <p className="text-[21px]">{role.does}</p>
        <p className="mt-4">February to April, 3 to 5 hours a week, training next to our current officer.</p>
      </Badge>
    );
  }

  const fullName = intern.full_name || intern.first_name || "";
  const first = intern.first_name || fullName.split(" ")[0];
  const linkedin = externalUrl(intern.linkedin_url);
  return (
    <Badge
      {...shared}
      big={first}
      title={fullName}
      subtitle={intern.major || role.team}
      flipLabel={`Flip ${fullName}'s badge to read more`}
      flipBackLabel={`Flip back ${fullName}'s badge`}
      backTitle={`Hi, I'm ${first}`}
      backLine={`${role.name} InternSHPE${intern.major ? `, ${intern.major}` : ""}`}
      link={linkedin && <LinkedIn href={linkedin} name={fullName} />}
    >
      <p className="text-[21px]">{intern.project ? `What I'm working on: ${intern.project}` : role.does}</p>
      <p className="mt-4">Training next to our current officer this spring.</p>
    </Badge>
  );
}

export function LinkedIn({ href, name }: { href: string; name: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="py-2.5 font-bold underline">
      LinkedIn<span className="sr-only"> profile for {name} (opens in a new tab)</span>
    </a>
  );
}
