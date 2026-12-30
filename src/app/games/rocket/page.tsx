import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import RocketGame from "@/components/games/RocketGame";

export const metadata: Metadata = { title: "Rocket SHPE" };

export default function RocketPage() {
  return (
    <div className="-mb-16 bg-[#001433] pb-24">
      <PageHeader title="Rocket SHPE" subtitle="From the LAMC launch pad to deep space. How far can you go?" />
      <div className="mx-auto max-w-6xl px-2 pt-8 sm:px-4 sm:pt-12">
        <div className="rounded-[28px] bg-white px-3 py-6 sm:p-9">
        <Link href="/games" className="mb-6 inline-block text-sm font-bold text-orange underline underline-offset-4">
          ← All games
        </Link>
        <RocketGame />
        </div>
      </div>
    </div>
  );
}
