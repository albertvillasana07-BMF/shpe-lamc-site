"use client";

import { useRef, useState, type ReactNode } from "react";
import css from "@/components/internshpe/internshpe.module.css";

const Slot = () => <div aria-hidden="true" className="mx-auto mb-3.5 h-3 w-16 shrink-0 rounded-full bg-[rgba(0,12,32,.85)]" />;

function nameSize(name: string) {
  return name.length > 11 ? 40 : name.length > 8 ? 54 : 72;
}

/** Shape of a person, for when there's no photo */
export function Silhouette({ mark, className }: { mark?: string; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" className={className}>
      <g fill="rgba(0,12,32,.45)">
        <path d="M10 400c4-90 60-126 134-138h112c74 12 130 48 134 138z" />
        <path d="M162 215h76v47h-76z" />
        <path d="M122 150a78 94 0 0 1 156 0c0 26-14 50-40 65h-76c-26-15-40-39-40-65z" />
      </g>
      {mark && (
        <text x="200" y="196" textAnchor="middle" fontWeight="800" fontSize="104" fill="#fff">{mark}</text>
      )}
    </svg>
  );
}

/** One hanging badge that flips over. Used for the board, past boards and InternSHPEs. */
export default function Badge({
  color,
  delay = 0,
  top,
  big,
  title,
  subtitle,
  photo,
  mark,
  flipLabel,
  flipBackLabel,
  backTitle,
  backLine,
  children,
  link,
}: {
  color: { main: string; dark: string };
  delay?: number;
  /** Small line over the big name */
  top: string;
  big: string;
  title: string;
  subtitle: string;
  photo?: string | null;
  mark?: string;
  flipLabel: string;
  flipBackLabel: string;
  backTitle: string;
  backLine: string;
  /** What the back says */
  children: ReactNode;
  link?: ReactNode;
}) {
  const [flipped, setFlipped] = useState(false);
  const frontBtn = useRef<HTMLButtonElement>(null);
  const backBtn = useRef<HTMLButtonElement>(null);
  const { main, dark } = color;

  // The button that was clicked turns away with the card, so move focus to the one that shows up
  function flip(next: boolean) {
    setFlipped(next);
    setTimeout(() => (next ? backBtn : frontBtn).current?.focus({ preventScroll: true }), 60);
  }

  const button = "min-h-11 shrink-0 rounded-full bg-white px-5 font-bold";

  return (
    <article className={css.badge} style={{ animationDelay: `${delay}s` }} data-no-reveal>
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
              <p className="whitespace-nowrap text-[15px] font-bold min-[380px]:text-[17px]">{top}</p>
              <p
                aria-hidden="true"
                className="h-[72px] whitespace-nowrap font-extrabold leading-[72px] tracking-tight"
                style={{ fontSize: nameSize(big) }}
              >
                {big}
              </p>
            </div>
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photo}
                alt={`Headshot of ${title}`}
                className={`absolute inset-x-0 bottom-0 w-full object-cover object-top ${photo.startsWith("/images/board/") ? "h-[440px]" : "h-[405px]"}`}
              />
            ) : (
              <Silhouette mark={mark} className="absolute bottom-0 left-1/2 h-[440px] w-[440px] max-w-none -translate-x-1/2" />
            )}
            <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-2.5 rounded-[18px] bg-[rgba(0,12,32,.9)] py-2.5 pl-[18px] pr-2.5">
              <div className="leading-tight">
                <h2 className="text-[19px]">{title}</h2>
                <p>{subtitle}</p>
              </div>
              <button ref={frontBtn} type="button" onClick={() => flip(true)} aria-label={flipLabel} className={button} style={{ color: dark }}>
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
            <h2 className={`mt-3 font-extrabold leading-[1.1] ${backTitle.length > 16 ? "text-[32px]" : "text-[40px]"}`}>{backTitle}</h2>
            <p className="mb-4 font-bold">{backLine}</p>
            {/* Long bios scroll. The tab stop lets keyboard users scroll them too. */}
            <div tabIndex={0} role="group" aria-label={`More about: ${title}`} className="-mx-2 mb-3 min-h-0 flex-1 overflow-y-auto px-2 text-[19px] leading-snug">
              {children}
            </div>
            <div className="flex items-center justify-between gap-3">
              {link ?? <span />}
              <button ref={backBtn} type="button" onClick={() => flip(false)} aria-label={flipBackLabel} className={button} style={{ color: dark }}>
                Flip back
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/** Lays badges out in a row that wraps, three across on a computer */
export function BadgeWall({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl justify-center gap-x-10 gap-y-14 overflow-hidden px-4 pb-20 pt-10 [grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),330px))]">
      {children}
    </div>
  );
}
