"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { externalUrl } from "@/lib/externalUrl";
import type { InternRole } from "@/lib/internshpe";
import type { InternRow } from "@/lib/types";
import css from "./internshpe.module.css";

const Slot = () => <div aria-hidden="true" className="mx-auto mb-3.5 h-3 w-16 rounded-full bg-[#1A0904]" />;

function nameSize(name: string) {
  return name.length > 11 ? 40 : name.length > 8 ? 54 : 72;
}

/** One hanging badge. Says "You?" until the board picks someone for the role. */
export default function InternBadge({ role, intern, delay }: { role: InternRole; intern: InternRow | null; delay: number }) {
  const [flipped, setFlipped] = useState(false);
  const frontBtn = useRef<HTMLButtonElement>(null);
  const backBtn = useRef<HTMLButtonElement>(null);

  const fullName = intern?.full_name || intern?.first_name || "";
  const first = intern?.first_name || fullName.split(" ")[0] || "You?";
  const linkedin = externalUrl(intern?.linkedin_url);
  const { main, dark } = role.color;

  // The button that was clicked turns away with the card, so move focus to the one that shows up
  function flip(next: boolean) {
    setFlipped(next);
    setTimeout(() => (next ? backBtn : frontBtn).current?.focus({ preventScroll: true }), 60);
  }

  const button = "min-h-11 rounded-full bg-white px-5 font-bold";

  return (
    <article className={css.badge} style={{ animationDelay: `${delay}s` }}>
      <div aria-hidden="true" className="flex h-24 flex-col items-center">
        <div className="h-[22px] w-[22px] shrink-0 rounded-full bg-white" />
        <div className="w-[26px] flex-1" style={{ background: main }} />
        <div className="relative z-10 -mb-3.5 h-5 w-[38px] shrink-0 rounded-md bg-[#8FA3B8]" />
      </div>
      <div className={`${css.lean} h-[540px]`}>
        <div className={`${css.turn} ${flipped ? css.flipped : ""}`}>
          {/* Front */}
          <div className={`${css.side} ${flipped ? css.off : ""}`} style={{ background: main, boxShadow: `0 10px 0 ${dark}` }}>
            <div className="px-2 pt-[17px] text-center">
              <Slot />
              <p className="whitespace-nowrap text-[15px] font-bold min-[380px]:text-[17px]">{role.name} InternSHPE</p>
              <p
                aria-hidden="true"
                className="h-[72px] whitespace-nowrap font-extrabold leading-[72px] tracking-tight"
                style={{ fontSize: nameSize(first) }}
              >
                {first}
              </p>
            </div>
            {intern?.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={intern.photo_url}
                alt={`Headshot of ${fullName}`}
                className="absolute inset-x-0 bottom-0 h-[405px] w-full object-cover object-top"
              />
            ) : (
              <svg aria-hidden="true" viewBox="0 0 400 400" className="absolute bottom-0 left-1/2 h-[440px] w-[440px] max-w-none -translate-x-1/2">
                <g fill="rgba(0,12,32,.45)">
                  <path d="M10 400c4-90 60-126 134-138h112c74 12 130 48 134 138z" />
                  <path d="M162 215h76v47h-76z" />
                  <path d="M122 150a78 94 0 0 1 156 0c0 26-14 50-40 65h-76c-26-15-40-39-40-65z" />
                </g>
                {!intern && (
                  <text x="200" y="196" textAnchor="middle" fontWeight="800" fontSize="104" fill="#fff">?</text>
                )}
              </svg>
            )}
            <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-2.5 rounded-[18px] bg-[rgba(0,12,32,.9)] py-2.5 pl-[18px] pr-2.5">
              <div className="leading-tight">
                <h2 className="text-[19px]">{intern ? fullName : "Could be you"}</h2>
                <p>{intern ? intern.major || role.team : "Open role"}</p>
              </div>
              <button
                ref={frontBtn}
                type="button"
                onClick={() => flip(true)}
                aria-label={intern ? `Flip ${fullName}'s badge to read more` : `Flip the ${role.name} badge to see the role`}
                className={button}
                style={{ color: dark }}
              >
                Flip
              </button>
            </div>
          </div>

          {/* Back */}
          <div
            className={`${css.side} ${css.back} ${flipped ? "" : css.off} flex flex-col px-6 pb-[22px] pt-[17px]`}
            style={{ background: main, boxShadow: `0 10px 0 ${dark}` }}
          >
            <Slot />
            <h2 className="mt-3 text-[40px] font-extrabold leading-[1.1]">{intern ? `Hi, I'm ${first}` : "Could be you"}</h2>
            <p className="mb-4 font-bold">
              {role.name} InternSHPE{intern?.major ? `, ${intern.major}` : ""}
            </p>
            {intern?.project ? (
              <p className="text-[21px] leading-snug">What I&apos;m working on: {intern.project}</p>
            ) : (
              <p className="text-[21px] leading-snug">{role.does}</p>
            )}
            <p className="mt-4 text-[19px]">
              {intern ? "Training next to our current officer this spring." : "February to April, 3 to 5 hours a week, training next to our current officer."}
            </p>
            <div className="mt-auto flex items-center justify-between gap-3">
              {intern ? (
                linkedin ? (
                  <a href={linkedin} target="_blank" rel="noopener noreferrer" className="py-2.5 font-bold underline">
                    LinkedIn<span className="sr-only"> profile for {fullName} (opens in a new tab)</span>
                  </a>
                ) : (
                  <span />
                )
              ) : (
                <Link href="/internshpe#apply" className="py-2.5 font-bold underline">
                  Apply for this role
                </Link>
              )}
              <button
                ref={backBtn}
                type="button"
                onClick={() => flip(false)}
                aria-label={intern ? `Flip back ${fullName}'s badge` : `Flip back the ${role.name} badge`}
                className={button}
                style={{ color: dark }}
              >
                Flip back
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
