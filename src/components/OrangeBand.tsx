import Link from "next/link";
import css from "@/components/internshpe/internshpe.module.css";

/** Orange strip at the bottom of a page with one button */
export default function OrangeBand({ title, text, href, button }: { title: string; text: string; href: string; button: string }) {
  return (
    <section className="bg-orange-bright text-[#001433]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-12">
        <div>
          <h2 className="text-3xl font-extrabold sm:text-4xl">{title}</h2>
          <p className="mt-2 text-lg font-medium">{text}</p>
        </div>
        <Link href={href} className={`${css.push} rounded-full bg-[#001433] px-7 py-3.5 font-bold text-white shadow-[0_6px_0_#8E3012] focus-visible:!outline-[#001433]`}>
          {button}
        </Link>
      </div>
    </section>
  );
}
