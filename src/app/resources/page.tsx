import type { Metadata } from "next";
import BigHeader from "@/components/BigHeader";
import OrangeBand from "@/components/OrangeBand";
import ResourceFinder, { type Resource } from "@/components/ResourceFinder";
import { createPublicClient } from "@/lib/supabase/public";
import type { ResourceRow } from "@/lib/types";

// Cached and rebuilt at most every 30 minutes, or right away when an admin saves a change.
export const revalidate = 1800;

export const metadata: Metadata = { title: "Resources", description: "Transfer, money, study and career links for LAMC engineering students." };

// Always-useful links. Files the board marks public in Admin show up above these.
const LINKS: Omit<Resource, "id">[] = [
  { group: "Transferring", title: "ASSIST", text: "Which LAMC classes count at each UC and CSU. Check it before you register.", url: "https://assist.org" },
  { group: "Transferring", title: "Cal State Apply", text: "One application for every CSU.", url: "https://www.calstate.edu/apply" },
  { group: "Transferring", title: "UC transfer admission", text: "Requirements, dates and the UC application.", url: "https://admission.universityofcalifornia.edu/admission-requirements/transfer-requirements/preparing-to-transfer/" },
  { group: "Transferring", title: "MESA at LAMC", text: "Support, a community and advising for STEM transfer students.", url: "https://lamission.edu/academics/pathways/shf/stem/mesa" },
  { group: "Paying for it", title: "FAFSA", text: "Start here every year. Most aid and scholarships ask for it.", url: "https://studentaid.gov/h/apply-for-aid/fafsa" },
  { group: "Paying for it", title: "California Student Aid Commission", text: "Cal Grants and the California Dream Act Application.", url: "https://www.csac.ca.gov" },
  { group: "Studying", title: "Khan Academy", text: "Free calculus, physics and chemistry lessons with practice.", url: "https://www.khanacademy.org" },
  { group: "Studying", title: "PhET simulations", text: "Play with circuits, forces and waves until they make sense.", url: "https://phet.colorado.edu" },
  { group: "Studying", title: "Desmos", text: "Free graphing calculator in your browser.", url: "https://www.desmos.com/calculator" },
  { group: "Getting hired", title: "SHPE National", text: "Membership, scholarships and the National Convention.", url: "https://shpe.org" },
  { group: "Getting hired", title: "O*NET", text: "Look up any job: what you'd do, what it pays, what you need.", url: "https://www.onetonline.org" },
];

export default async function PublicResourcesPage() {
  const supabase = createPublicClient();
  // The database already limits visitors to public files. The filter just makes it clear.
  const { data } = await supabase.from("resources").select("*").eq("is_public", true).order("title", { ascending: true });

  const files = await Promise.all(
    ((data ?? []) as ResourceRow[]).map(async (r): Promise<Resource | null> => {
      if (!r.file_url) return null;
      const [open, download] = await Promise.all([
        supabase.storage.from("resources").createSignedUrl(r.file_url, 7200),
        supabase.storage.from("resources").createSignedUrl(r.file_url, 7200, { download: true }),
      ]);
      if (!open.data) return null;
      return { id: r.id, title: r.title, text: r.description ?? "", group: r.category?.trim() || "From the chapter", url: open.data.signedUrl, download: download.data?.signedUrl ?? null };
    })
  );
  const list = [...files.filter((f): f is Resource => f !== null), ...LINKS.map((l) => ({ ...l, id: l.url }))];

  return (
    <div className="on-dark -mb-16 bg-[#001433] text-[17px] text-[#DCE9F6]">
      <BigHeader title="Stuff that helps" intro="Transferring, paying for it, passing your classes and getting hired. No login needed." bg="#0063B0" line="#1470B8" />
      <ResourceFinder list={list} />
      <OrangeBand title="Looking for money?" text="Scholarships are on their own page, sorted by what's open now." href="/scholarships" button="See scholarships" />
    </div>
  );
}
