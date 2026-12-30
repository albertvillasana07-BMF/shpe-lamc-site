import type { Metadata } from "next";
import Link from "next/link";
import BigHeader from "@/components/BigHeader";

export const metadata: Metadata = { title: "Games" };

const GAMES = [
  {
    href: "/games/wordle",
    emoji: "🔤",
    title: "Weekly Wordle",
    text: "A new 5-letter word every Monday. Solve it in as few guesses as you can and top this week's leaderboard.",
    tag: "New word weekly",
  },
  {
    href: "/games/rocket",
    emoji: "🚀",
    title: "Rocket SHPE",
    text: "Launch from LAMC into deep space. Dodge asteroids, grab SHPE logos, and see how far you can fly.",
    tag: "Arcade",
  },
];

export default function GamesPage() {
  return (
    <div className="on-dark -mb-16 bg-[#001433] text-[17px] text-[#DCE9F6]">
      <BigHeader title="SHPE Arcade" intro="Take a study break. Weekly leaderboards, bragging rights included." bg="#A82E02" line="#BC4A22" />
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-14">
        <ul className="grid gap-6 sm:grid-cols-2">
          {GAMES.map((g, i) => (
            <li key={g.href}>
              <Link
                href={g.href}
                className="flex h-full flex-col rounded-[28px] p-8 text-white transition-transform hover:-translate-y-1 motion-reduce:hover:transform-none"
                style={{ background: ["#1F6FB5", "#146E6E"][i % 2] }}
              >
                <span className="text-6xl" aria-hidden="true">{g.emoji}</span>
                <span className="mt-5 font-bold">{g.tag}</span>
                <h2 className="text-4xl font-extrabold tracking-tight">{g.title}</h2>
                <p className="mt-2 text-lg">{g.text}</p>
                <span aria-hidden="true" className="mt-6 self-start rounded-full bg-white px-6 py-2.5 font-bold text-[#001433]">Play</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 rounded-[26px] border-[2.5px] border-dashed border-[#5FB3B3] p-6 text-center text-lg text-white">
          <span aria-hidden="true">🤫 </span>
          There&apos;s also a secret game hidden somewhere on this site, with its own leaderboard. Can you find it?
        </p>
      </div>
    </div>
  );
}
