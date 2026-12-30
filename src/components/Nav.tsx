"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import dynamic from "next/dynamic";
import { DISCIPLINES } from "@/components/DisciplineBar";
import { NAV, type NavLink } from "@/components/navLinks";
import css from "@/components/nav.module.css";

// Only download the games when someone opens the arcade
const ArcadeModal = dynamic(() => import("@/components/games/ArcadeModal"), { ssr: false });

const Chevron = () => (
  <svg aria-hidden="true" viewBox="0 0 12 12" className={`${css.chevron} h-3 w-3 shrink-0`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 4.2 6 8l4-3.800" />
  </svg>
);

/** Icon for a major's link, nothing for the rest */
function MajorIcon({ link }: { link: NavLink }) {
  const Icon = DISCIPLINES.find((d) => link.href === `/majors/${d.name.toLowerCase()}`)?.Icon;
  return Icon ? <Icon size={20} stroke={1.75} aria-hidden="true" className="shrink-0 text-orange-bright" /> : null;
}

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false); // phone and tablet menu
  const [fold, setFold] = useState<string | null>(null); // section opened inside it
  const [drop, setDrop] = useState<string | null>(null); // dropdown on wide screens
  const [instant, setInstant] = useState(false);
  const [arcadeOpen, setArcadeOpen] = useState(false);
  const closeArcade = useCallback(() => setArcadeOpen(false), []);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const symbolRef = useRef<HTMLImageElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hovered = useRef(false);

  // The phone tab bar's "Menu" button opens this menu
  useEffect(() => {
    const openMenu = () => setOpen(true);
    window.addEventListener("shpe-open-menu", openMenu);
    return () => window.removeEventListener("shpe-open-menu", openMenu);
  }, []);

  // Escape closes whatever is open and puts focus back on its button. So does clicking elsewhere.
  useEffect(() => {
    if (!open && !drop) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setInstant(true);
      if (drop) headerRef.current?.querySelector<HTMLElement>(`[data-section="${drop}"]`)?.focus();
      else buttonRef.current?.focus();
      setDrop(null);
      setOpen(false);
    }
    function onDown(e: globalThis.PointerEvent) {
      if (!headerRef.current?.contains(e.target as Node)) setDrop(null);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, drop]);

  function closeAll() {
    clearTimeout(timer.current);
    setOpen(false);
    setDrop(null);
  }

  // A mouse opens dropdowns by resting on them. The short wait on the way out
  // means cutting a corner with the mouse doesn't close it on you.
  function enter(e: PointerEvent, label: string | null) {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    if (label === drop) return;
    setInstant(drop !== null && label !== null);
    if (drop !== null) setDrop(label);
    else timer.current = setTimeout(() => setDrop(label), 60);
    hovered.current = label !== null;
  }
  function leave(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setInstant(false);
      setDrop(null);
    }, 180);
  }
  function toggle(label: string, byKeyboard: boolean) {
    clearTimeout(timer.current);
    setInstant(byKeyboard);
    // The mouse just opened it by resting there, so this first click keeps it open
    if (drop === label && hovered.current && !byKeyboard) {
      hovered.current = false;
      return;
    }
    hovered.current = false;
    setDrop(drop === label ? null : label);
  }
  function blur(e: FocusEvent) {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setDrop(null);
  }

  function spin() {
    closeAll();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    symbolRef.current?.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 650, easing: "cubic-bezier(0.77, 0, 0.175, 1)" });
  }

  const openArcade = () => {
    closeAll();
    setArcadeOpen(true);
  };

  const isHere = (href: string) => pathname === href || (href === "/events" && pathname.startsWith("/events/"));
  const top = `${css.press} flex h-10 items-center gap-1.5 whitespace-nowrap rounded-[10px] border-2 px-1.5 text-sm font-semibold min-[1240px]:px-2 min-[1240px]:text-[15px] min-[1320px]:px-2.5 min-[1320px]:text-base`;
  const row = "flex w-full items-center justify-between py-3 text-left text-lg font-semibold";

  return (
    <header ref={headerRef} className={`${css.nav} on-dark sticky top-0 z-50 bg-navy text-white shadow-md`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:py-3">
        {/* The whole title is the button back to the home page */}
        <Link
          href="/"
          onClick={spin}
          className="flex shrink-0 items-center gap-3 rounded-lg transition-opacity hover:opacity-90"
          aria-label="SHPE Los Angeles Mission College, home"
        >
          <Image
            ref={symbolRef}
            src="/images/symbol.png"
            alt=""
            width={52}
            height={52}
            priority
            className="h-10 w-10 shrink-0 sm:h-[52px] sm:w-[52px]"
          />
          <span className="flex flex-col items-start">
            <Image src="/images/shpe-wordmark-white.png" alt="" width={395} height={146} priority className="h-6 w-auto sm:h-[38px]" />
            <span className="font-shpe mt-1 whitespace-nowrap text-xs font-semibold text-orange-bright [font-stretch:75%] sm:text-[15px]">
              Los Angeles Mission College
            </span>
          </span>
        </Link>

        {/* Wide screens: every section across the top */}
        <nav aria-label="Main" className={`${instant ? css.instant : ""} mr-14 hidden nav:block`}>
          <ul className="flex items-center gap-0.5">
            {NAV.map((item) => {
              if ("href" in item) {
                const here = isHere(item.href);
                return (
                  <li key={item.label} onPointerEnter={(e) => enter(e, null)}>
                    <Link
                      href={item.href}
                      onClick={closeAll}
                      aria-current={here ? "page" : undefined}
                      className={`${top} border-transparent hover:text-gold ${here ? "text-gold" : ""}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              }
              const shown = drop === item.label;
              const here = item.links.some((l) => isHere(l.href));
              const id = `menu-${item.label.toLowerCase()}`;
              return (
                <li key={item.label} className="relative" onBlur={blur} onPointerEnter={(e) => enter(e, item.label)} onPointerLeave={leave}>
                  <button
                    type="button"
                    data-section={item.label}
                    aria-expanded={shown}
                    aria-controls={id}
                    onClick={(e) => toggle(item.label, e.detail === 0)}
                    className={`${top} ${shown ? "border-orange-bright" : "border-transparent"} ${here ? "text-gold" : ""}`}
                  >
                    {item.label}
                    <Chevron />
                  </button>
                  {/* The padding on top keeps the mouse "inside" on its way down */}
                  <div id={id} data-open={shown} className={`${css.drop} absolute left-1/2 top-full -ml-[150px] w-[300px] pt-2 ${item.wide ? "!-ml-[210px] !w-[420px]" : ""}`}>
                    <ul className={`rounded-2xl bg-white p-2 text-navy shadow-[0_18px_40px_rgba(0,12,40,.35)] ring-1 ring-navy/10 ${item.wide ? "grid grid-cols-2" : ""}`}>
                      {item.links.map((l) => (
                        <li key={l.href} className={item.wide && l.href === "/majors" ? "col-span-2 mt-1 border-t border-navy/10 pt-1" : ""}>
                          <Link
                            href={l.href}
                            onClick={closeAll}
                            aria-current={isHere(l.href) ? "page" : undefined}
                            className={`${css.press} flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-[#E8F0FA] focus-visible:!outline-orange ${isHere(l.href) ? "bg-[#E8F0FA]" : ""}`}
                          >
                            <MajorIcon link={l} />
                            <span>
                              <span className="block font-bold leading-snug">{l.label}</span>
                              {l.note && <span className="block text-sm text-navy/75">{l.note}</span>}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
            <li onPointerEnter={(e) => enter(e, null)}>
              <button type="button" onClick={openArcade} className={`${top} border-transparent hover:text-gold`}>
                Games
              </button>
            </li>
            <li className="ml-1.5" onPointerEnter={(e) => enter(e, null)}>
              <Link href="/contact#contact" onClick={closeAll} className={`${css.press} flex h-10 items-center whitespace-nowrap rounded-full bg-orange-bright px-3.5 text-sm font-bold text-[#001433] hover:bg-[#ff7a4a] min-[1240px]:px-4 min-[1240px]:text-[15px] min-[1320px]:text-base`}>
                Contact Us
              </Link>
            </li>
          </ul>
        </nav>

        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="site-menu"
          className={`${css.press} flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/50 hover:border-white nav:hidden`}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span aria-hidden="true" className="relative block h-5 w-6">
            <span className={`${css.bar} ${css.line} ${css.top}`} />
            <span className={`${css.bar} ${css.line} ${css.mid}`} />
            <span className={`${css.bar} ${css.line} ${css.low}`} />
          </span>
        </button>
      </div>

      {/* Phones and tablets: the same sections, folded up */}
      <nav
        id="site-menu"
        aria-label="Menu"
        data-open={open}
        className={`${css.sheet} absolute inset-x-0 top-full max-h-[calc(100svh-4rem)] overflow-y-auto overscroll-contain border-t border-white/10 bg-navy-light pb-20 shadow-xl md:pb-4 nav:hidden`}
      >
        <ul className="mx-auto max-w-6xl px-4 py-2">
          <li className="border-b border-white/10">
            <Link href="/" onClick={closeAll} aria-current={pathname === "/" ? "page" : undefined} className={`${row} ${pathname === "/" ? "text-gold" : ""}`}>Home</Link>
          </li>
          {NAV.map((item) => {
            if ("href" in item) {
              const here = isHere(item.href);
              return (
                <li key={item.label} className="border-b border-white/10">
                  <Link href={item.href} onClick={closeAll} aria-current={here ? "page" : undefined} className={`${row} ${here ? "text-gold" : ""}`}>{item.label}</Link>
                </li>
              );
            }
            const shown = fold === item.label;
            const id = `fold-${item.label.toLowerCase()}`;
            return (
              <li key={item.label} className="border-b border-white/10">
                <button
                  type="button"
                  aria-expanded={shown}
                  aria-controls={id}
                  onClick={() => setFold(shown ? null : item.label)}
                  className={`${row} ${item.links.some((l) => isHere(l.href)) ? "text-gold" : ""}`}
                >
                  {item.label}
                  <Chevron />
                </button>
                <div id={id} data-open={shown} className={css.fold}>
                  <ul className={item.wide ? "grid grid-cols-2" : ""}>
                    {item.links.map((l) => (
                      <li key={l.href} className={`last:pb-3 ${item.wide && l.href === "/majors" ? "col-span-2" : ""}`}>
                        <Link
                          href={l.href}
                          onClick={closeAll}
                          aria-current={isHere(l.href) ? "page" : undefined}
                          className={`flex min-h-11 items-center gap-2.5 px-3 text-[17px] ${isHere(l.href) ? "font-bold text-gold" : "text-[#DCE9F6]"}`}
                        >
                          <MajorIcon link={l} />
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
          <li className="border-b border-white/10">
            <button type="button" onClick={openArcade} className={row}>
              Games <span aria-hidden="true">🎮</span>
            </button>
          </li>
          <li>
            <Link href="/contact#contact" onClick={closeAll} className={row}>Contact Us</Link>
          </li>
        </ul>
      </nav>
      {arcadeOpen && <ArcadeModal onClose={closeArcade} />}
    </header>
  );
}
