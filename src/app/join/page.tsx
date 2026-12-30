import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BigHeader from "@/components/BigHeader";
import JoinForm from "@/components/JoinForm";
import { bigTitle } from "@/components/ui";
import { createPublicClient } from "@/lib/supabase/public";
import type { SiteSettings } from "@/lib/types";

// Cached and rebuilt at most every 60 minutes, or right away when an admin saves a change.
export const revalidate = 3600;

export const metadata: Metadata = { title: "Join", description: "Join SHPE at Los Angeles Mission College." };

const PERKS = [
  { title: "Money for school", text: "Find scholarships you can apply for right now.", href: "/scholarships", link: "See scholarships", color: "#FF652F" },
  { title: "People who get it", text: "Meet students in your major and the ones a step ahead.", href: "/members", link: "Find members", color: "#72A9BE" },
  { title: "Something for your resume", text: "Run events, help kids build stuff, or train for the board.", href: "/internshpe", link: "See InternSHPE", color: "#3E9BE0" },
  { title: "National Convention", text: "Workshops and a career fair with companies hiring engineers.", href: "/majors", link: "Explore majors", color: "#FF652F" },
];
const STEPS = [
  ["Sign up", "Your name, email and student ID. That's it."],
  ["Watch your email", "The board will send you what's next."],
  ["Pull up", "Come to a meeting or an event and say what's up."],
];

export default async function JoinPage() {
  const { data } = await createPublicClient().from("site_settings").select("join_image_url, join_image_alt").eq("id", 1).single();
  const settings = data as Pick<SiteSettings, "join_image_url" | "join_image_alt"> | null;
  const joinImage = settings?.join_image_url || "/images/home-hero.jpg";

  return (
    <div className="on-dark -mb-16 bg-[#001433] text-[17px] text-[#DCE9F6]">
      <BigHeader title="Join the familia" intro="SHPE helps Hispanic students make it in engineering, and everyone's welcome. You don't need to be an engineering major to start." bg="#A82E02" line="#BC4A22" />

      <section aria-labelledby="signup" className="mx-auto grid max-w-6xl items-stretch gap-8 px-4 pt-14 md:grid-cols-2">
        <div className="rounded-[28px] bg-[#0B2C6B] p-6 sm:p-8">
          <h2 id="signup" className="mb-5 text-4xl font-extrabold tracking-tight text-white">Sign up</h2>
          <JoinForm />
        </div>
        <div className="relative min-h-[320px] overflow-hidden rounded-[28px]">
          <Image
            src={joinImage}
            alt={settings?.join_image_alt || "SHPE LAMC members at a chapter event"}
            fill
            className="object-cover"
            sizes="(min-width: 768px) 50vw, 100vw"
            unoptimized={joinImage.startsWith("http")}
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-24">
        <h2 className={bigTitle}>What you get</h2>
        <div className="mt-9 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map((p) => (
            <div key={p.title} data-reveal className="border-t-[5px] pt-4" style={{ borderColor: p.color }}>
              <h3 className="text-2xl leading-tight text-white">{p.title}</h3>
              <p className="mt-1.5">{p.text}</p>
              <Link href={p.href} className="mt-2 inline-flex min-h-11 items-center font-bold text-[#9CCBEF] underline underline-offset-4">{p.link}</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-28 pt-24">
        <h2 className={bigTitle}>What happens next</h2>
        <ol className="mt-9 grid gap-5 md:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="rounded-[26px] p-7 text-white" style={{ background: ["#C8451F", "#1F6FB5", "#146E6E"][i] }}>
              <span aria-hidden="true" className="text-6xl font-extrabold leading-none">{i + 1}</span>
              <h3 className="mt-4 text-2xl leading-tight">{title}</h3>
              <p className="mt-1.5">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
