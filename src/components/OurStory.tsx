import Link from "next/link";
import type { SiteSettings } from "@/lib/types";

export const DEFAULT_STORY_TEXT = `SHPE at Los Angeles Mission College was brought back to life by Vincent Esparza, who restarted the chapter as its president. Because of his work, LAMC engineering students once again have a home for mentorship, community, and a real path into the field.

Today we're a chapter dedicated to bettering our community. Working alongside LAMC, we bring hands-on science to local kids and families, showing the next generation that engineering is something they can see themselves doing.

And we build with the future in mind. Everything we do is about making sure the students who follow us are ready to step into the roles we leave behind.`;

export const DEFAULT_BUILDER_TEXT = `This website was created by Alberto Villasana, chapter president, so that SHPE LAMC never has to start from scratch again. Community college chapters turn over fast. Officers transfer, and too often what they built leaves with them.

This site is meant to stay behind: a home for our resources, a tool to recruit new members, and something future boards can lean on and keep building, long after we've moved on.`;

export const DEFAULT_BUILDER_SIGNATURE = "Alberto Villasana, Chapter President";
export const DEFAULT_MOS_TEXT = "Hands-on experiments that get kids excited about science.";
export const DEFAULT_SIS_TEXT = "A spring event bringing STEM to our local community.";

function Paragraphs({ text, className }: { text: string; className: string }) {
  return (
    <>
      {text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} className={className}>
            {p}
          </p>
        ))}
    </>
  );
}

function PersonIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 20c0-4 4-6 8-6s8 2 8 6" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

const h2 = "text-[clamp(2.4rem,6vw,4.75rem)] font-extrabold leading-none tracking-tight text-white";

/** How Vincent brought the chapter back */
export default function OurStory({ settings }: { settings: SiteSettings | null }) {
  return (
    <section aria-labelledby="our-story-heading" className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-24 md:grid-cols-[minmax(0,380px)_1fr] md:gap-14">
      <figure className="max-w-[380px]">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-navy-light text-white/80">
          {settings?.founder_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img loading="lazy" decoding="async"
              src={settings.founder_image_url}
              alt={settings.founder_image_alt || "Vincent Esparza"}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <PersonIcon size={56} />
            </div>
          )}
        </div>
        <figcaption className="mt-3.5">
          <span className="block text-[22px] font-bold text-white">Vincent Esparza</span>
          <span className="block text-orange-bright">Restarted SHPE LAMC</span>
        </figcaption>
      </figure>
      <div>
        <h2 id="our-story-heading" className={`${h2} mb-7`}>One student brought this chapter back.</h2>
        <Paragraphs text={settings?.story_text || DEFAULT_STORY_TEXT} className="mb-4 text-lg leading-relaxed text-[#DCE7F5] sm:text-xl" />
        <p className="mt-6 flex flex-wrap gap-x-7 gap-y-2 text-xl font-bold text-orange-bright">
          <Link href="/alumni" className="underline underline-offset-4">See past boards and alumni</Link>
          <Link href="/members" className="underline underline-offset-4">Find members</Link>
        </p>
      </div>
    </section>
  );
}

/** A note from the president who built the site */
export function BuiltForNext({ settings }: { settings: SiteSettings | null }) {
  return (
    <section aria-labelledby="built-heading" className="mx-auto max-w-6xl px-4 pt-24">
      <div data-reveal className="grid items-center gap-7 rounded-[32px] bg-navy p-7 text-white sm:grid-cols-[auto_1fr] sm:p-10">
        <div className="h-32 w-32 overflow-hidden rounded-full bg-navy-light text-white/80 md:h-44 md:w-44">
          {settings?.builder_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img loading="lazy" decoding="async"
              src={settings.builder_image_url}
              alt={settings.builder_image_alt || "Alberto Villasana"}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <PersonIcon size={40} />
            </div>
          )}
        </div>
        <div>
          <h2 id="built-heading" className="mb-3.5 text-[clamp(1.8rem,4vw,2.4rem)] font-extrabold leading-tight">Built for the chapters that come next</h2>
          <Paragraphs text={settings?.builder_text || DEFAULT_BUILDER_TEXT} className="mb-3 text-lg leading-relaxed text-[#DCE7F5]" />
          <p className="mt-2 font-bold text-orange-bright">{settings?.builder_signature || DEFAULT_BUILDER_SIGNATURE}</p>
        </div>
      </div>
    </section>
  );
}
