import type { Metadata } from "next";
import BigHeader from "@/components/BigHeader";
import OrangeBand from "@/components/OrangeBand";
import { bigTitle } from "@/components/ui";
import { createPublicClient } from "@/lib/supabase/public";
import type { SponsorRow } from "@/lib/types";

// Cached and rebuilt at most every 60 minutes, or right away when an admin saves a change.
export const revalidate = 3600;


const TIER_ORDER = ["Diamond", "Platinum", "Gold", "Silver"] as const;

const TIER_STYLES: Record<string, { cols: string; logoHeight: string }> = {
  Diamond: { cols: "grid-cols-1 sm:grid-cols-2", logoHeight: "h-40" },
  Platinum: { cols: "grid-cols-2 sm:grid-cols-3", logoHeight: "h-28" },
  Gold: { cols: "grid-cols-2 sm:grid-cols-3", logoHeight: "h-20" },
  Silver: { cols: "grid-cols-3 sm:grid-cols-4", logoHeight: "h-12" },
};

function SponsorLogo({ s, heightClass }: { s: SponsorRow; heightClass: string }) {
  const inner = (
    <>
      {s.logo_url ? (
        // The name is printed right below, so the logo itself is decorative
        // eslint-disable-next-line @next/next/no-img-element
        <img loading="lazy" decoding="async" src={s.logo_url} alt="" className={`${heightClass} w-full object-contain`} />
      ) : (
        <div
          aria-hidden="true"
          className={`flex ${heightClass} w-full items-center justify-center rounded bg-navy/5 font-bold text-navy`}
        >
          {s.name}
        </div>
      )}
      <span className="text-lg font-bold text-navy">{s.name}</span>
    </>
  );
  const cls =
    "flex flex-col items-center gap-3 rounded-[26px] bg-white p-7 text-center";

  if (!s.website_url) return <div className={cls}>{inner}</div>;
  return (
    <a href={s.website_url} target="_blank" rel="noopener noreferrer" className={`${cls} transition-transform hover:-translate-y-1 motion-reduce:hover:transform-none`}>
      {inner}
      <span className="sr-only"> website (opens in a new tab)</span>
    </a>
  );
}

const USES = [
  ["Getting students there", "Travel and tickets for the National Convention and its career fair."],
  ["Hands-on outreach", "Supplies for events like Magic of Science and Spring into STEM."],
  ["Workshops", "Resume help, interview prep and time with working engineers."],
];

export const metadata: Metadata = { title: "Sponsors" };

export default async function SponsorsPage() {
  const supabase = createPublicClient();
  const { data: sponsors } = await supabase
    .from("sponsors")
    .select("*")
    .order("created_at", { ascending: false });

  const rows = (sponsors ?? []) as SponsorRow[];
  const tiered = TIER_ORDER.map((tier) => ({
    tier,
    sponsors: rows.filter((s) => s.tier === tier),
  })).filter((g) => g.sponsors.length > 0);
  const untiered = rows.filter((s) => !TIER_ORDER.includes(s.tier as (typeof TIER_ORDER)[number]));

  return (
    <div className="on-dark -mb-16 bg-[#001433] text-[17px] text-[#DCE9F6]">
      <BigHeader title="Who backs us" intro="The companies helping our students get to conventions, workshops and careers." bg="#146E6E" line="#1F7A7A" />
      <div className="mx-auto flex max-w-6xl flex-col gap-14 px-4 pb-24 pt-14">
        {rows.length === 0 && <p className="text-2xl text-white">We&apos;re building our sponsor list for this year. You could be the first.</p>}
        {tiered.map(({ tier, sponsors: group }) => (
          <section key={tier} aria-label={`${tier} sponsors`}>
            <h2 className={bigTitle}>{tier}</h2>
            <div className={`mt-7 grid gap-5 ${TIER_STYLES[tier].cols}`}>
              {group.map((s) => <SponsorLogo key={s.id} s={s} heightClass={TIER_STYLES[tier].logoHeight} />)}
            </div>
          </section>
        ))}
        {untiered.length > 0 && (
          <section aria-label="Supporters">
            <h2 className={bigTitle}>Supporters</h2>
            <div className="mt-7 grid grid-cols-2 gap-5 sm:grid-cols-3">
              {untiered.map((s) => <SponsorLogo key={s.id} s={s} heightClass="h-20" />)}
            </div>
          </section>
        )}
        <section aria-label="What sponsors support">
          <h2 className={bigTitle}>Where it goes</h2>
          <div className="mt-9 grid gap-8 md:grid-cols-3">
            {USES.map(([title, text], i) => (
              <div key={title} data-reveal className="border-t-[5px] pt-4" style={{ borderColor: ["#FF652F", "#72A9BE", "#3E9BE0"][i] }}>
                <h3 className="text-2xl leading-tight text-white">{title}</h3>
                <p className="mt-1.5">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
      <OrangeBand title="Your company can be here too" text="Partner with SHPE LAMC and meet the next class of engineers." href="/sponsors/apply" button="Become a sponsor" />
    </div>
  );
}
