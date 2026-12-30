import BigHeader from "@/components/BigHeader";

/** Page title for the simpler pages. Same look as the big ones. */
export default function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="on-dark">
      <BigHeader title={title} intro={subtitle ?? ""} bg="#001F5B" line="#12377F" />
    </div>
  );
}
