import type { Metadata } from "next";
import Link from "next/link";
import BigHeader from "@/components/BigHeader";
import OrangeBand from "@/components/OrangeBand";
import MemberSearch from "@/components/directory/MemberSearch";
import { COLORS, getDirectory } from "@/lib/directory";

// Cached and rebuilt at most every 60 minutes, or right away when an admin saves a change.
export const revalidate = 3600;

export const metadata: Metadata = { title: "Members", description: "Look up SHPE LAMC members by name or major, or add yourself." };

export default async function MembersPage() {
  const { everyone } = await getDirectory();
  return (
    <div className="on-dark -mb-16 bg-[#021F22] text-[17px] text-[#DCE9F6]">
      <BigHeader
        title="Find your people"
        intro="Everyone in SHPE LAMC who wants to be found, sorted by major. Look somebody up or add yourself."
        bg="#146E6E"
        line="#1F7A7A"
      >
        <Link href="/members/add" className="mt-7 inline-block rounded-full bg-orange-bright px-7 py-3.5 font-bold text-[#001433] shadow-[0_6px_0_#8E3012]">
          Add me
        </Link>
      </BigHeader>
      <MemberSearch people={everyone} colors={COLORS} />
      <OrangeBand title="Not on here yet?" text="Takes about two minutes. The board checks it before it goes up." href="/members/add" button="Add me" />
    </div>
  );
}
