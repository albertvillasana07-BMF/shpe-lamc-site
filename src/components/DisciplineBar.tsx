import Link from "next/link";
import {
  IconBolt,
  IconBuildingBridge,
  IconBuildingFactory,
  IconCpu,
  IconFlask,
  IconHeartbeat,
  IconLeaf,
  IconRocket,
  IconSettings,
} from "@tabler/icons-react";

// The four official SHPE logo colors, repeating across the bar
const COLORS = [
  { bg: "#D33A02", icon: "#ffffff" },
  { bg: "#FD652F", icon: "#001433" },
  { bg: "#72A9BE", icon: "#001433" },
  { bg: "#0070C0", icon: "#ffffff" },
];

export const DISCIPLINES = [
  { name: "Civil", Icon: IconBuildingBridge },
  { name: "Mechanical", Icon: IconSettings },
  { name: "Electrical", Icon: IconBolt },
  { name: "Computer", Icon: IconCpu },
  { name: "Chemical", Icon: IconFlask },
  { name: "Aerospace", Icon: IconRocket },
  { name: "Biomedical", Icon: IconHeartbeat },
  { name: "Environmental", Icon: IconLeaf },
  { name: "Industrial", Icon: IconBuildingFactory },
];

/**
 * Bar of engineering disciplines in SHPE colors, under every page header.
 * Each block goes to that major's page.
 */
export default function DisciplineBar({ current }: { current?: string }) {
  return (
    <nav aria-label="Engineering majors">
      <ul className="grid grid-cols-9">
        {DISCIPLINES.map(({ name, Icon }, i) => {
          const c = COLORS[i % COLORS.length];
          const active = current === name.toLowerCase();
          return (
            <li key={name}>
              <Link
                href={`/majors/${name.toLowerCase()}`}
                title={`${name} engineering`}
                aria-current={active ? "page" : undefined}
                className="group flex h-12 flex-col items-center justify-center gap-0.5 text-[13px] font-semibold focus-visible:relative focus-visible:z-10 lg:h-16"
                style={{ backgroundColor: c.bg, color: c.icon, boxShadow: active ? `inset 0 -6px 0 ${c.icon}` : undefined }}
              >
                <Icon size={22} stroke={1.75} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:scale-110" />
                <span className="sr-only lg:not-sr-only">{name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Just the colors and icons, no links. The footer uses it to hide the secret game. */
export function DisciplineStrip() {
  return (
    <div
      role="img"
      aria-label={`Engineering disciplines: ${DISCIPLINES.map((d) => d.name).join(", ")}`}
      className="flex w-full"
    >
      {DISCIPLINES.map(({ name, Icon }, i) => {
        const c = COLORS[i % COLORS.length];
        return (
          <div
            key={name}
            title={name}
            className="flex h-7 flex-1 items-center justify-center"
            style={{ backgroundColor: c.bg, color: c.icon }}
          >
            <Icon size={16} stroke={1.75} aria-hidden="true" />
          </div>
        );
      })}
    </div>
  );
}
