import type { ReactNode } from "react";
import DisciplineBar from "@/components/DisciplineBar";
import css from "@/components/internshpe/internshpe.module.css";

/** Big graph-paper page header with the majors bar under it */
export default function BigHeader({
  title,
  intro,
  bg,
  line,
  dark = true,
  children,
}: {
  title: string;
  intro: string;
  bg: string;
  line: string;
  /** false when the background is light and needs dark text */
  dark?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <section
        className={`${css.grid} ${dark ? "text-white" : "text-[#001433]"}`}
        style={{ "--line": line, backgroundColor: bg } as React.CSSProperties}
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-14">
          <h1 className="text-[clamp(2.6rem,9vw,7rem)] font-extrabold leading-[1.02] tracking-tight">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg font-medium sm:text-xl">{intro}</p>
          {children}
        </div>
      </section>
      <DisciplineBar />
    </>
  );
}
