import type { Metadata } from "next";
import Link from "next/link";
import Badge, { BadgeWall } from "@/components/Badge";
import BigHeader from "@/components/BigHeader";
import OrangeBand from "@/components/OrangeBand";
import { LinkedIn } from "@/components/internshpe/InternBadge";
import { CHAPTER_EMAIL } from "@/lib/chapter";
import { COLORS, getDirectory } from "@/lib/directory";
import { createPublicClient } from "@/lib/supabase/public";
import type { SiteSettings } from "@/lib/types";

// Cached and rebuilt at most every 60 minutes, or right away when an admin saves a change.
export const revalidate = 3600;

export const metadata: Metadata = { title: "Board and Contact", description: "Meet the SHPE LAMC board and get in touch." };

export default async function ContactPage() {
  const [{ data }, { board }] = await Promise.all([
    createPublicClient().from("site_settings").select("*").eq("id", 1).single(),
    getDirectory(),
  ]);
  const settings = data as SiteSettings | null;
  const email = settings?.chapter_email || CHAPTER_EMAIL;
  const instagram = settings?.instagram_handle;
  const big = "mt-1 break-words text-2xl font-bold text-white";

  return (
    <div className="on-dark -mb-16 bg-[#001433] text-[17px] text-[#DCE9F6]">
      <BigHeader title="Meet the board" intro="The students running SHPE LAMC this year. Flip a badge to get to know them." bg="#001F5B" line="#12377F">
        <p className="mt-6 flex flex-wrap gap-x-7 gap-y-2 text-lg font-bold">
          <a href="#contact" className="underline underline-offset-4">Talk to us</a>
          <Link href="/alumni" className="underline underline-offset-4">See past boards and alumni</Link>
        </p>
      </BigHeader>

      <BadgeWall>
        {board.map((p, i) => {
          const first = p.name.split(" ")[0];
          return (
            <Badge
              key={p.id}
              color={COLORS[i % 3]}
              delay={(i % 3) * 0.15}
              top={p.role || "Board"}
              big={first}
              title={p.name}
              subtitle={p.major}
              photo={p.photo}
              flipLabel={`Flip ${p.name}'s badge to read more`}
              flipBackLabel={`Flip back ${p.name}'s badge`}
              backTitle={`Hi, I'm ${first}`}
              backLine={[p.role, p.major].filter(Boolean).join(", ")}
              link={p.linkedin && <LinkedIn href={p.linkedin} name={p.name} />}
            >
              <p className="whitespace-pre-line">{p.bio || "On the SHPE LAMC board this year."}</p>
            </Badge>
          );
        })}
      </BadgeWall>

      <section id="contact" aria-labelledby="contact-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-24">
        <h2 id="contact-title" className="mb-8 text-[clamp(2.4rem,6vw,4.5rem)] font-extrabold leading-none tracking-tight text-white">Talk to us</h2>
        <dl className="grid gap-8 md:grid-cols-3">
          <div className="border-t-[5px] border-orange-bright pt-4">
            <dt>Email</dt>
            <dd className={big}><a href={`mailto:${email}`} className="underline underline-offset-4">{email}</a></dd>
          </div>
          {instagram && (
            <div className="border-t-[5px] border-[#72A9BE] pt-4">
              <dt>Instagram</dt>
              <dd className={big}>
                <a href={`https://instagram.com/${instagram.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {instagram}<span className="sr-only"> on Instagram (opens in a new tab)</span>
                </a>
              </dd>
            </div>
          )}
          <div className="border-t-[5px] border-[#3E9BE0] pt-4">
            <dt>Find us</dt>
            <dd className={big}>{settings?.location ?? "Los Angeles Mission College"}</dd>
          </div>
        </dl>
      </section>
      <OrangeBand title="Want one of these badges?" text="InternSHPE trains the next board every spring." href="/internshpe" button="See InternSHPE" />
    </div>
  );
}
