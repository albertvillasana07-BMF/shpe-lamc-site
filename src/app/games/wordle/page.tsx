import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import WordleGame from "@/components/games/WordleGame";

export const metadata: Metadata = { title: "Weekly Wordle" };

export default function WordlePage() {
  return (
    <div className="-mb-16 bg-[#001433] pb-24">
      <PageHeader title="Weekly Wordle" subtitle="One word a week. Fewest guesses wins." />
      <div className="mx-auto max-w-6xl px-2 pt-8 sm:px-4 sm:pt-12">
        <div className="rounded-[28px] bg-white px-3 py-6 sm:p-9">
        <Link href="/games" className="mb-6 inline-block text-sm font-bold text-orange underline underline-offset-4">
          ← All games
        </Link>
        <WordleGame />
        </div>
      </div>
    </div>
  );
}
