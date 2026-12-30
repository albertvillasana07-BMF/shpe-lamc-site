import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconArrowUpRight } from "@tabler/icons-react";
import DisciplineBar, { DISCIPLINES } from "@/components/DisciplineBar";
import PersonCard from "@/components/directory/PersonCard";
import css from "@/components/internshpe/internshpe.module.css";
import { COLORS, getDirectory } from "@/lib/directory";
import { LOOKS, MAJORS, PAY_DATE, PAY_SOURCE } from "@/lib/majors";

// Cached and rebuilt at most every 60 minutes, or right away when an admin saves a change.
export const revalidate = 3600;

export function generateStaticParams() {
  return MAJORS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/majors/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const major = MAJORS.find((m) => m.slug === slug);
  return major ? { title: `${major.name} engineering`, description: major.tag } : {};
}

const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;

export default async function MajorPage({ params }: PageProps<"/majors/[slug]">) {
  const { slug } = await params;
  const at = MAJORS.findIndex((m) => m.slug === slug);
  if (at < 0) notFound();
  const major = MAJORS[at];
  const prev = MAJORS[(at + MAJORS.length - 1) % MAJORS.length];
  const next = MAJORS[(at + 1) % MAJORS.length];
  const look = LOOKS[major.look];
  const { Icon } = DISCIPLINES.find((d) => d.name === major.name)!;

  const people = (await getDirectory()).everyone.filter((p) => p.field === slug);
  const first = people[0]?.name.split(" ")[0];
  const h2 = "text-[clamp(2.2rem,5.4vw,4rem)] font-extrabold leading-none tracking-tight text-white";
  const section = "mx-auto max-w-6xl px-4 pt-20 sm:pt-24";
  const link = "font-bold underline underline-offset-2";

  return (
    <div className="on-dark -mb-16 text-[17px] text-[#E2EAF2]" style={{ background: look.bg }}>
      <section
        className={css.grid}
        style={{ "--line": look.line, backgroundColor: look.hero, color: look.heroText } as React.CSSProperties}
      >
        <div className="mx-auto flex max-w-6xl items-center gap-8 px-4 py-14 sm:py-16">
          <div className="min-w-0 flex-[2]">
            <h1 className="text-[clamp(2.4rem,8vw,6.5rem)] font-extrabold leading-[0.98] tracking-tight">{major.name} engineering</h1>
            <p className="mt-6 max-w-xl text-xl font-medium leading-snug sm:text-2xl">{major.tag}</p>
          </div>
          <Icon aria-hidden="true" stroke={1} className={`${css.draw} hidden h-auto max-w-[300px] flex-1 md:block`} />
        </div>
      </section>
      <DisciplineBar current={slug} />

      <section className={`${section}`}>
        {people.length > 0 ? (
          <>
            <h2 className={h2}>People to connect with</h2>
            <p className="mt-4 max-w-2xl text-xl">
              {people.length === 1 ? `${first} is` : "They're"} in this major at LAMC. Say hi on LinkedIn or find {people.length === 1 ? "them" : "one of them"} at the next meeting.
            </p>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {people.map((p, i) => (
                <li key={p.id}><PersonCard person={p} color={COLORS[i % COLORS.length]} /></li>
              ))}
            </ul>
            <p className="mt-8 text-xl">
              <Link href="/contact" className={link} style={{ color: look.accent }}>Meet the board</Link>. Study it too?{" "}
              <Link href="/members/add" className={link}>Add yourself</Link>
            </p>
          </>
        ) : (
          <>
            <h2 className={h2}>Be the first</h2>
            <p className="mt-5 max-w-2xl text-xl">
              Nobody on our site lists this major yet. If it is yours, come put it on the map.{" "}
              <Link href="/internshpe" className={link} style={{ color: look.accent }}>See InternSHPE</Link> or{" "}
              <Link href="/members/add" className={link}>add yourself to the members page</Link>.
            </p>
          </>
        )}
      </section>

      <section className={section}>
        <h2 className={h2}>What you would work on</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {major.work.map(([title, text]) => (
            <div key={title} data-reveal className="border-t-[5px] pt-4" style={{ borderColor: look.accent }}>
              <h3 className="text-[28px] leading-tight text-white">{title}</h3>
              <p className="mt-1.5 text-lg">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${section} grid gap-10 md:grid-cols-2`} aria-label="Pay and classes">
        <div data-reveal>
          <p className="text-[clamp(3.6rem,9vw,6.5rem)] font-extrabold leading-none tracking-tighter" style={{ color: look.accent }}>
            {major.pay}
          </p>
          <p className="mt-3 max-w-sm text-xl">
            Median pay in the US, {PAY_DATE}. Half make more, half make less, and new grads usually start lower.{" "}
            <a href={PAY_SOURCE} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: look.accent }}>
              Source: Bureau of Labor Statistics<NewTab />
            </a>
          </p>
        </div>
        <div data-reveal>
          <h2 className="text-[32px] font-extrabold leading-tight text-white">What it takes</h2>
          <p className="mt-2 text-xl">Usually a bachelor&apos;s degree. You can start at LAMC and transfer.</p>
          <p className="mt-3 text-xl"><strong className="text-white">Classes you will see:</strong> {major.classes}</p>
        </div>
      </section>

      <section className={section}>
        <h2 className={h2}>Jobs to look up</h2>
        <ul className="mt-6 grid gap-x-12 md:grid-cols-2">
          {major.jobs.map((job) => (
            <li key={job}>
              <a
                href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(job)}&location=Los%20Angeles`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 border-b border-white/25 py-4 text-xl font-bold text-white hover:underline sm:text-2xl"
              >
                <span>{job}<NewTab /></span>
                <IconArrowUpRight aria-hidden="true" className="shrink-0" />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-4">Each one opens a live LinkedIn search for Los Angeles.</p>
      </section>

      <section className={`${section} pb-24`}>
        <h2 className={h2}>Companies to know</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {major.companies.map(([name, url]) => (
            <li key={name}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-[22px] px-6 py-7 text-2xl font-extrabold leading-tight transition-transform hover:-translate-y-1 motion-reduce:hover:transform-none"
                style={{ background: look.hero, color: look.heroText }}
              >
                {name}<NewTab />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <nav aria-label="Other majors" className="bg-black/30">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-4 py-7 text-xl font-bold text-white">
          <Link href={`/majors/${prev.slug}`} className="underline underline-offset-4">Previous: {prev.name}</Link>
          <Link href={`/majors/${next.slug}`} className="underline underline-offset-4">Next: {next.name}</Link>
        </div>
      </nav>
    </div>
  );
}
