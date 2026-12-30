"use client";

import Link from "next/link";
import { useState } from "react";
import css from "@/components/internshpe/internshpe.module.css";

const Dot = () => <span aria-hidden="true" className="h-3.5 w-3.5 shrink-0 rounded-full bg-orange-bright" />;

/** Sponsor names rolling by. New sponsors added in the admin area show up here too. */
export default function SponsorStrip({ sponsors }: { sponsors: { name: string; url: string | null }[] }) {
  const [paused, setPaused] = useState(false);

  // The row repeats four times so it never runs out. Only the first is read out loud or tabbable.
  const row = (copy: number) => (
    <div key={copy} aria-hidden={copy > 0 || undefined} className="flex shrink-0 items-center">
      {sponsors.map((s) => (
        <span key={s.name} className="flex items-center">
          {s.url ? (
            <a href={s.url} target="_blank" rel="noopener noreferrer" tabIndex={copy > 0 ? -1 : undefined} className="px-11 font-extrabold text-white hover:underline">
              {s.name}<span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <span className="px-11 font-extrabold text-white">{s.name}</span>
          )}
          <Dot />
        </span>
      ))}
      <Link href="/sponsors" tabIndex={copy > 0 ? -1 : undefined} className="px-11 font-semibold text-[#8CC4DA] hover:underline">
        Your company can be here too
      </Link>
      <Dot />
    </div>
  );

  return (
    <section aria-label="Our sponsors" className="relative overflow-hidden pt-14" data-no-reveal>
      <div className={`${css.roll} ${paused ? css.paused : ""} flex w-max items-center whitespace-nowrap text-[clamp(2.1rem,4.4vw,3.75rem)] leading-tight`}>
        {[0, 1, 2, 3].map(row)}
      </div>
      <div className="mx-auto max-w-6xl px-4 pt-5 motion-reduce:hidden">
        <button type="button" onClick={() => setPaused(!paused)} className="min-h-11 rounded-full border-2 border-[#8CC4DA] px-5 font-semibold text-white hover:bg-white/10">
          {paused ? "Play" : "Pause"} moving names
        </button>
      </div>
    </section>
  );
}
