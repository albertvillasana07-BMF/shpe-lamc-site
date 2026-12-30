"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Smooth, small slide-up as sections scroll onto the screen. Lives in the main
 * layout, so every public page gets it without extra work.
 *
 * - Off for anyone with "reduce motion" turned on, and in the admin area.
 * - Only touches things below the screen when the page loads, so nothing flashes.
 * - Screen readers can read everything the whole time.
 *
 * Add data-reveal to animate something that isn't picked up by itself, or
 * data-no-reveal to leave a section alone.
 */
const PICK = "h2, li, figure, article, dl > div, form, .shadow-sm, [data-reveal]";
const SKIP = "[data-no-reveal], [role=region], [aria-roledescription], [role=dialog], nav";

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/games")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.getElementById("main-content");
    if (!main || !("IntersectionObserver" in window)) return;

    const all = [...main.querySelectorAll<HTMLElement>(PICK)].filter(
      (el) => !el.closest(SKIP) && el.getBoundingClientRect().top > window.innerHeight * 0.95
    );
    // If a card is animating, leave the pieces inside it alone
    const items = all.filter((el) => !all.some((other) => other !== el && other.contains(el)));
    const waiting = new Set(items);
    const moving = new Map<HTMLElement, Animation>();

    function show(el: HTMLElement, delay = 0, slide = true) {
      if (!waiting.delete(el)) return;
      observer.unobserve(el);
      el.style.opacity = "";
      const animation = el.animate(
        [
          { opacity: 0, translate: slide ? "0 40px" : "0 0" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 700, delay, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" }
      );
      moving.set(el, animation);
      animation.onfinish = () => moving.delete(el);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        // Things that arrive together come in one after another
        entries
          .filter((e) => e.isIntersecting || e.boundingClientRect.top < 0)
          .forEach((e, i) => show(e.target as HTMLElement, Math.min(i, 5) * 90));
      },
      { rootMargin: "0px 0px -8% 0px" }
    );

    for (const el of items) {
      el.style.opacity = "0";
      observer.observe(el);
    }

    // Never leave something hidden when a keyboard user lands on it or someone prints
    const onFocus = (e: FocusEvent) => {
      for (const el of waiting) if (el.contains(e.target as Node)) show(el, 0, false);
    };
    // Hold a card still while it's being pressed, so the button can't slide
    // out from under the click
    let held: Animation[] = [];
    const hold = (e: PointerEvent) => {
      for (const [el, animation] of moving) {
        if (!el.contains(e.target as Node)) continue;
        animation.pause();
        held.push(animation);
      }
    };
    const release = () => {
      held.forEach((animation) => animation.play());
      held = [];
    };
    const showAll = () => [...waiting].forEach((el) => show(el));
    main.addEventListener("focusin", onFocus);
    main.addEventListener("pointerdown", hold);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("beforeprint", showAll);

    return () => {
      observer.disconnect();
      main.removeEventListener("focusin", onFocus);
      main.removeEventListener("pointerdown", hold);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("beforeprint", showAll);
      for (const el of waiting) el.style.opacity = "";
    };
  }, [pathname]);

  return null;
}
