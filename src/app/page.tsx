import Image from "next/image";
import Link from "next/link";
import {
  IconCalendarEvent, IconFlask, IconPlant2, IconSchool, IconUsersGroup, IconWorld,
} from "@tabler/icons-react";
import BlockStack from "@/components/internshpe/BlockStack";
import DisciplineBar from "@/components/DisciplineBar";
import OurStory, { BuiltForNext, DEFAULT_MOS_TEXT } from "@/components/OurStory";
import PhotoSlideshow from "@/components/PhotoSlideshow";
import SponsorStrip from "@/components/home/SponsorStrip";
import { createPublicClient } from "@/lib/supabase/public";
import { todayInLA } from "@/lib/dates";
import { externalUrl } from "@/lib/externalUrl";
import { INTERNSHPE, applicationWindow } from "@/lib/internshpe";
import type { HomeHighlightRow, SiteSettings, SlideshowPhotoRow, SponsorRow } from "@/lib/types";

// Cached and rebuilt at most every 60 minutes, or right away when an admin saves a change.
export const revalidate = 3600;

const DEFAULT_HERO_SUBTITLE =
  "Engineering students at Los Angeles Mission College building community, mentorship and career opportunities, together.";

// Update these three every year
const STATS = [
  { number: "80+", label: "kids at Magic of Science", color: "#FF7A4A" },
  { number: "240", label: "volunteer hours, give or take", color: "#8CC4DA" },
  { number: "10", label: "events, give or take", color: "#5AAEEB" },
];

// The big orange section hides itself the day after the event. New event? Change it here.
const NEXT_BIG_EVENT = { day: "2027-03-12", label: "Mar 12", name: "Spring into STEM", text: "Build a catapult, then check out RC cars, planes and a robot arm." };

const PLACES = [
  { name: "MESA at LAMC", text: "Support for STEM transfer students", href: "https://lamission.edu/academics/pathways/shf/stem/mesa", bg: "#0070C0", fg: "#ffffff", Icon: IconSchool },
  { name: "Magic of Science", text: "LAMC's free family science day", href: "https://lamission.edu/campus-life/events/2024/10/26/magic-science-magia-de-ciencia", bg: "#FF652F", fg: "#001433", Icon: IconFlask },
  { name: "Spring into STEM", text: "Hands-on STEM for our community", href: "/events", bg: "#72A9BE", fg: "#001433", Icon: IconPlant2 },
  { name: "National Convention", text: "SHPE's biggest event of the year", href: "https://shpe.org/engage/events/national-convention/", bg: "#D33A02", fg: "#ffffff", Icon: IconWorld },
  { name: "STEM at LAMC", text: "Classes, research and events", href: "https://lamission.edu/stem", bg: "#146E6E", fg: "#ffffff", Icon: IconUsersGroup },
  { name: "Everything else", text: "Familia Feud, club rush and more", href: "/events", bg: "#ffffff", fg: "#001433", Icon: IconCalendarEvent },
];

const LINES = ["#FF652F", "#72A9BE", "#3E9BE0"];

const DEFAULT_ABOUT_US =
  "SHPE LAMC is the Los Angeles Mission College chapter of the Society of Hispanic Professional Engineers. We connect engineering students with mentorship, scholarships, and career opportunities, while giving back through outreach to local middle and high schools.";

const DEFAULT_HIGHLIGHTS = [
  {
    title: "Mentorship & Networking",
    body: "Connect with engineering professionals and alumni.",
    color: "bg-orange",
  },
  {
    title: "Scholarships",
    body: "Opportunities through SHPE National and local sponsors.",
    color: "bg-teal",
  },
  {
    title: "National Convention",
    body: "Travel, workshops, and the career fair.",
    color: "bg-pink",
  },
  {
    title: "Hands-on Outreach",
    body: "Work with local middle & high school programs.",
    color: "bg-navy",
  },
  {
    title: "Resume & Interview Prep",
    body: "Workshops throughout the semester.",
    color: "bg-gold",
  },
  {
    title: "Community",
    body: "A community that supports your path through engineering.",
    color: "bg-orange",
  },
];

const h2 = "text-[clamp(2.4rem,6vw,4.75rem)] font-extrabold leading-none tracking-tight text-white";
const orangeButton = "inline-block rounded-full bg-orange-bright px-7 py-3.5 text-lg font-bold text-[#001433] hover:opacity-90";
const lineButton = "inline-block rounded-full border-2 border-white px-7 py-3 text-lg font-bold text-white hover:bg-white/10";

export default async function HomePage() {
  const supabase = createPublicClient();

  const [{ data: settingsData }, { data: highlightsData }, { data: photosData }, { data: sponsorsData }] =
    await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).single(),
      supabase.from("home_highlights").select("*").order("sort_order", { ascending: true }),
      supabase.from("slideshow_photos").select("*").order("sort_order", { ascending: true }),
      supabase.from("sponsors").select("*").order("created_at", { ascending: true }),
    ]);

  const settings = settingsData as SiteSettings | null;
  const dbHighlights = (highlightsData ?? []) as HomeHighlightRow[];
  const highlights = dbHighlights.length > 0 ? dbHighlights : DEFAULT_HIGHLIGHTS;
  const banner = settings?.hero_image_url || "/images/hero-banner.jpg";
  const bannerAlt =
    settings?.hero_image_alt ||
    "SHPE LAMC, Society of Hispanic Professional Engineers at Los Angeles Mission College. We are dedicated to empowering students to realize their potential in STEM fields through education, services, familia, and opportunities.";
  const slidePhotos = ((photosData ?? []) as SlideshowPhotoRow[]).map((p) => ({
    src: p.image_url,
    alt: p.alt_text || p.caption || "SHPE LAMC chapter photo",
    caption: p.caption,
  }));
  const sponsors = ((sponsorsData ?? []) as SponsorRow[]).map((s) => ({
    name: s.name.replace(/\s+(Technologies|Inc\.?|LLC|Corporation|Corp\.?)$/i, ""),
    url: externalUrl(s.website_url),
  }));
  const eventAhead = todayInLA() <= NEXT_BIG_EVENT.day;
  const applyOpen = applicationWindow() !== "closed";

  return (
    <div className="on-dark -mb-16 bg-[#000C28] text-[17px] text-white">
      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-x-0 top-0 h-[clamp(300px,56vw,810px)]">
          <Image
            src="/images/home-hero.jpg"
            alt="SHPE LAMC members posing together in a classroom, with one member lying across the front"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(0,12,40,.12)_0%,rgba(0,12,40,.12)_45%,#000C28_97%)]" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-[clamp(240px,43vw,620px)]">
          <h1 className="text-[clamp(3.1rem,9.2vw,8rem)] font-extrabold leading-[0.94] tracking-tighter">We build engineers.</h1>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
            <p className="max-w-xl flex-[1_1_320px] text-xl text-[#E3EDF7]">{settings?.hero_subtitle || DEFAULT_HERO_SUBTITLE}</p>
            <div className="flex flex-wrap gap-3.5">
              <Link href="/join" className={orangeButton}>Join SHPE LAMC</Link>
              <Link href="/events" className={lineButton}>See upcoming events</Link>
            </div>
          </div>
        </div>
      </section>
      <DisciplineBar />

      <SponsorStrip sponsors={sponsors} />

      {/* Numbers */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:pt-24">
        <h2 className={h2}>Small chapter. Big year.</h2>
        <dl className="mt-10 grid gap-10 sm:grid-cols-3">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-2 text-lg text-[#C9D8EC]">{s.label}</dt>
              <dd className="text-[clamp(4rem,8vw,7rem)] font-extrabold leading-none tracking-tighter" style={{ color: s.color }}>{s.number}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Photo slideshow */}
      <section className="px-4 pt-20" aria-label="Photos">
        <PhotoSlideshow photos={slidePhotos} onDark />
      </section>

      {/* Links to the places and programs we work with */}
      <section className="mx-auto max-w-6xl px-4 pt-24">
        <h2 className={h2}>Where we show up</h2>
        {settings?.mos_image_url && (
          <figure data-reveal className="relative mt-9 h-[300px] overflow-hidden rounded-[28px] sm:h-[460px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={settings.mos_image_url} alt={settings.mos_image_alt ?? ""} loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_60%]" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,rgba(0,10,34,.94)_60%)] px-6 pb-5 pt-24">
              <span className="block text-[28px] font-bold leading-tight">Magic of Science</span>
              <span className="text-[#DCE7F5]">{settings.mos_text || DEFAULT_MOS_TEXT}</span>
            </figcaption>
          </figure>
        )}
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLACES.map(({ name, text, href, bg, fg, Icon }) => {
            const inside = (
              <>
                <Icon size={34} stroke={1.75} aria-hidden="true" />
                <span>
                  <span className="block text-[28px] font-extrabold leading-tight">{name}</span>
                  <span className="mt-1.5 block">{text}</span>
                </span>
              </>
            );
            const cls = "flex h-full min-h-[160px] flex-col justify-between gap-5 rounded-3xl p-6 transition-transform hover:-translate-y-1 motion-reduce:hover:transform-none";
            return (
              <li key={name}>
                {href.startsWith("/") ? (
                  <Link href={href} className={cls} style={{ background: bg, color: fg }}>{inside}</Link>
                ) : (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={cls} style={{ background: bg, color: fg }}>
                    {inside}<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* About, with the whole banner */}
      <section className="mx-auto max-w-6xl px-4 pt-24">
        <h2 className={h2}>Who we are</h2>
        <p className="mt-6 max-w-3xl whitespace-pre-line text-lg text-[#DCE7F5] sm:text-xl">{settings?.about_us || DEFAULT_ABOUT_US}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={banner} alt={bannerAlt} loading="lazy" decoding="async" data-reveal className="mt-8 h-auto w-full rounded-[28px]" />
      </section>

      <OurStory settings={settings} />

      {/* InternSHPE */}
      <section className="blueprint mt-24 overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-14 md:grid-cols-2">
          <div data-reveal>
            <h2 className="text-5xl font-extrabold tracking-tight sm:text-6xl">
              Intern<span className="text-orange-bright">SHPE</span>
            </h2>
            <p className="mt-3 text-2xl font-bold">Learn to run it by running it.</p>
            <p className="mt-3 max-w-md text-lg text-[#dbe3f2]">
              Our spring leadership internship. Six roles, three months.{applyOpen && ` Apply by ${INTERNSHPE.closesLabel}.`}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/internshpe" className="rounded-full bg-white px-6 py-3 font-bold text-navy hover:opacity-90">
                {applyOpen ? "See open roles" : "See the roles"}
              </Link>
              <Link href="/internshpe/meet" className="rounded-full border-2 border-white/70 px-6 py-3 font-bold text-white hover:bg-white/10">
                Meet the InternSHPEs
              </Link>
            </div>
          </div>
          <BlockStack floor="#0D2C6B" line="#3E6DB5" />
        </div>
      </section>

      {/* Next big event */}
      {eventAhead && (
        <section className="bg-orange-bright text-[#001433]">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:grid-cols-2">
            <div data-reveal>
              <p className="text-[clamp(4.5rem,10vw,8.5rem)] font-extrabold leading-[0.9] tracking-tighter">{NEXT_BIG_EVENT.label}</p>
              <h2 className="mt-4 text-[40px] font-extrabold leading-tight">{NEXT_BIG_EVENT.name}</h2>
              <p className="mt-1.5 max-w-md text-xl font-medium">{settings?.sis_text || NEXT_BIG_EVENT.text}</p>
            </div>
            {settings?.sis_image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={settings.sis_image_url} alt={settings.sis_image_alt ?? ""} loading="lazy" decoding="async" data-reveal className="aspect-video w-full rounded-[28px] object-cover" />
            )}
          </div>
        </section>
      )}

      {/* Why join */}
      <section className="mx-auto max-w-6xl px-4 pt-24">
        <h2 className={h2}>Why join</h2>
        <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 md:grid-cols-3">
          {highlights.map((item, i) => (
            <div key={"id" in item ? item.id : i} data-reveal className="border-t-[5px] pt-4" style={{ borderColor: LINES[i % 3] }}>
              <h3 className="text-2xl leading-tight">{item.title}</h3>
              <p className="mt-1.5 text-[#C9D8EC]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <BuiltForNext settings={settings} />

      <section className="mx-auto max-w-6xl px-4 pb-28 pt-24">
        <h2 className="text-[clamp(3.4rem,10vw,8.5rem)] font-extrabold leading-[0.92] tracking-tighter">Pull up.</h2>
        <p className="mb-8 mt-6 max-w-lg text-[22px] text-[#DCE7F5]">Come to a meeting, meet the board and see if it is your thing.</p>
        <Link href="/join" className={orangeButton}>Join SHPE LAMC</Link>
      </section>
    </div>
  );
}
