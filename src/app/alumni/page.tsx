import type { Metadata } from "next";
import Link from "next/link";
import Badge, { BadgeWall } from "@/components/Badge";
import BigHeader from "@/components/BigHeader";
import OrangeBand from "@/components/OrangeBand";
import PersonCard from "@/components/directory/PersonCard";
import { LinkedIn } from "@/components/internshpe/InternBadge";
import { COLORS, boardYear, getDirectory } from "@/lib/directory";

// Cached and rebuilt at most every 60 minutes, or right away when an admin saves a change.
export const revalidate = 3600;

export const metadata: Metadata = { title: "Past boards and alumni", description: "The people who built SHPE LAMC, and where they went next." };

export default async function AlumniPage() {
  const { board, past } = await getDirectory();
  const now = boardYear();
  const officers = past.filter((p) => p.role && p.years);
  const years = [...new Set(officers.map((p) => p.years))].filter((y) => y !== now).sort().reverse();
  const grid = "grid gap-4 sm:grid-cols-2 md:grid-cols-3";
  const blue = "font-bold text-[#9CCBEF] underline";

  return (
    <div className="on-dark -mb-16 bg-[#001433] text-[17px] text-[#DCE9F6]">
      <BigHeader title="Past boards and alumni" intro="The people who built this chapter, and where they went next." bg="#72A9BE" line="#8DBCCD" dark={false} />

      <BadgeWall>
        {past.map((p, i) => {
          const first = p.name.split(" ")[0];
          const top = [p.role || "Alumni", p.years].filter(Boolean).join(" ");
          return (
            <Badge
              key={p.id}
              color={COLORS[(i + 1) % 3]}
              delay={(i % 3) * 0.15}
              top={top}
              big={first}
              title={p.name}
              subtitle={p.major}
              photo={p.photo}
              flipLabel={`Flip ${p.name}'s badge to read more`}
              flipBackLabel={`Flip back ${p.name}'s badge`}
              backTitle={first}
              backLine={[top, p.major].filter(Boolean).join(", ")}
              link={p.linkedin && <LinkedIn href={p.linkedin} name={p.name} />}
            >
              {p.bio && <p>{p.bio}</p>}
              {p.nowAt && <p className="mt-3">Now at {p.nowAt}.</p>}
              {!p.bio && !p.nowAt && <p>Part of the group that built this chapter.</p>}
            </Badge>
          );
        })}
        <Badge
          color={COLORS[(past.length + 1) % 3]}
          delay={0.3}
          top="Past Board or Alumni"
          big="You?"
          mark="?"
          title="Were you here?"
          subtitle="Any year, any role"
          flipLabel="Flip the open badge to see how to get on here"
          flipBackLabel="Flip back the open badge"
          backTitle="Were you here?"
          backLine="Past board or alumni"
          link={<Link href="/members/add" className="py-2.5 font-bold underline">Add me</Link>}
        >
          <p>Send us your name, the years you were in the chapter, and where you are now. Students want to see where this can go.</p>
        </Badge>
      </BadgeWall>

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-8">
        <h2 className="mb-9 text-[clamp(2.4rem,6vw,4.5rem)] font-extrabold leading-none tracking-tight text-white">Boards by year</h2>
        {[{ year: now, people: board, note: <>On the board now. <Link href="/contact" className={blue}>Meet them</Link></> },
          ...years.map((year) => ({
            year,
            people: officers.filter((p) => p.years === year),
            note: <>Were you on this board too? <Link href="/members/add" className={blue}>Add yourself</Link></>,
          }))].map((g) => (
          <section key={g.year} aria-label={`${g.year} board`} className="grid gap-6 border-t-[3px] border-[#72A9BE] py-9 md:grid-cols-[210px_1fr]">
            <div>
              <h3 className="text-[44px] font-extrabold leading-none tracking-tight text-white">{g.year}</h3>
              <p className="mt-2.5">{g.note}</p>
            </div>
            <ul className={grid}>
              {g.people.map((p, i) => (
                <li key={p.id}><PersonCard person={p} line={p.role} color={COLORS[i % 3]} /></li>
              ))}
            </ul>
          </section>
        ))}
        <section aria-label="Earlier boards" className="grid gap-6 border-t-[3px] border-[#72A9BE] py-9 md:grid-cols-[210px_1fr]">
          <h3 className="text-[36px] font-extrabold leading-none tracking-tight text-white">Before that</h3>
          <div>
            <p className="text-2xl font-bold text-white">We are still tracking everybody down.</p>
            <p className="mt-2">
              If you were on an earlier board, or you know who was, help us fill this in.{" "}
              <Link href="/members/add" className={blue}>Add a past board member</Link>
            </p>
          </div>
        </section>
      </div>
      <OrangeBand title="Went to LAMC and SHPE?" text="Get your badge up here so the next class can find you." href="/members/add" button="Add me" />
    </div>
  );
}
