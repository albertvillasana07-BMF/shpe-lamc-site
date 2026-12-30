import type { Metadata } from "next";
import BigHeader from "@/components/BigHeader";
import OrangeBand from "@/components/OrangeBand";
import EventFinder from "@/components/events/EventFinder";
import { createPublicClient } from "@/lib/supabase/public";
import { todayInLA } from "@/lib/dates";
import { tidyEvents } from "@/lib/tidyEvents";
import type { EventRow } from "@/lib/types";

// Cached and rebuilt at most every 60 minutes, or right away when an admin saves a change.
export const revalidate = 3600;

export const metadata: Metadata = { title: "Events", description: "SHPE LAMC meetings, workshops and outreach, plus what's happening around campus." };

export default async function EventsPage() {
  const { data } = await createPublicClient().from("events").select("*");
  const { upcoming, past } = tidyEvents((data ?? []) as EventRow[], todayInLA());
  return (
    <div className="on-dark -mb-16 bg-[#001433] text-[17px] text-[#DCE9F6]">
      <BigHeader title="What's happening" intro="Our meetings, workshops and outreach, plus what's going on around campus. Add any of it to your calendar." bg="#0063B0" line="#1470B8" />
      <EventFinder upcoming={upcoming} past={past} />
      <OrangeBand title="Want to help run one?" text="Join the chapter and pull up to the next meeting." href="/join" button="Join SHPE LAMC" />
    </div>
  );
}
