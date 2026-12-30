import type { Metadata } from "next";
import BigHeader from "@/components/BigHeader";
import SponsorApplyForm from "./SponsorApplyForm";

export const metadata: Metadata = { title: "Become a Sponsor" };

export default function SponsorApplyPage() {
  return (
    <div className="on-dark -mb-16 bg-[#001433] text-[17px] text-[#DCE9F6]">
      <BigHeader title="Become a sponsor" intro="Tell us a bit about your organization and we'll follow up." bg="#001F5B" line="#12377F" />
      <div className="mx-auto max-w-3xl px-4 pb-28 pt-14">
        <div className="rounded-[28px] bg-[#0B2C6B] p-6 sm:p-9"><SponsorApplyForm /></div>
      </div>
    </div>
  );
}
