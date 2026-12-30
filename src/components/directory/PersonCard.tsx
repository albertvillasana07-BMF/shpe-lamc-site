import { Silhouette } from "@/components/Badge";
import type { Person } from "@/lib/directory";

/** Small photo card: name, role and LinkedIn. Used on Members, majors and past boards. */
export default function PersonCard({ person: p, color, line }: { person: Person; color: { main: string; dark: string }; line?: string }) {
  return (
    <article
      className="relative mx-auto h-[365px] w-full max-w-[260px] overflow-hidden rounded-3xl text-white transition-transform duration-200 hover:-translate-y-1.5 hover:-rotate-1 motion-reduce:hover:transform-none"
      style={{ background: color.main, boxShadow: `0 8px 0 ${color.dark}` }}
    >
      <div aria-hidden="true" className="mx-auto mt-3.5 h-2.5 w-12 rounded-full bg-[rgba(0,12,32,.75)]" />
      {p.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={p.photo}
          alt=""
          loading="lazy"
         
          className={`absolute inset-x-0 w-full ${p.photo.startsWith("/images/board/") ? "top-5" : "bottom-0 h-[330px] object-cover object-top"}`}
        />
      ) : (
        <Silhouette className="absolute bottom-0 left-1/2 h-[290px] w-[290px] max-w-none -translate-x-1/2" />
      )}
      <div className="absolute inset-x-2.5 bottom-2.5 rounded-2xl bg-[rgba(0,12,32,.9)] px-3.5 py-2.5 leading-tight">
        <h3 className="text-lg leading-tight">{p.name}</h3>
        <p className="mt-0.5">{line ?? p.role}</p>
        {p.nowAt && <p className="text-[15px]">Now at {p.nowAt}</p>}
        {p.linkedin && (
          <a href={p.linkedin} target="_blank" rel="noopener noreferrer" className="inline-block py-1 font-bold text-[#9CCBEF] underline-offset-2 hover:underline">
            LinkedIn<span className="sr-only"> profile for {p.name} (opens in a new tab)</span>
          </a>
        )}
      </div>
    </article>
  );
}
