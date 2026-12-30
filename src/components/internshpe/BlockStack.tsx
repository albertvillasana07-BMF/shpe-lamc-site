"use client";

import { useState, type PointerEvent } from "react";
import css from "./internshpe.module.css";

// Six blocks, one per board role, stacked with President on top
const BLOCKS = [
  { name: "Secretary", x: -138, y: 0, delay: 0, front: "#2A78BD", side: "#164D80", top: "#5B9FD8", ink: "#ffffff" },
  { name: "Social Media Manager", x: 0, y: 0, delay: 0.15, front: "#157878", side: "#0B4B4B", top: "#3AA5A5", ink: "#ffffff" },
  { name: "Social Media Marketer", x: 138, y: 0, delay: 0.3, front: "#7FB2DE", side: "#4C82B2", top: "#B5D5F0", ink: "#001F5B" },
  { name: "Treasurer", x: -69, y: -91, delay: 0.6, front: "#F6F9FC", side: "#A9BFD3", top: "#FFFFFF", ink: "#001F5B" },
  { name: "Vice President", x: 69, y: -91, delay: 0.75, front: "#C8451F", side: "#862B11", top: "#E8704B", ink: "#ffffff" },
  { name: "President", x: 0, y: -182, delay: 1.1, front: "#FF652F", side: "#B9542E", top: "#FFB896", ink: "#001F5B" },
];

export default function BlockStack({ floor = "#0A5C66", line = "#4FB3B0" }: { floor?: string; line?: string }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function move(e: PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = e.currentTarget.getBoundingClientRect();
    setTilt({
      x: -8 * ((e.clientY - box.top) / box.height - 0.5),
      y: 16 * ((e.clientX - box.left) / box.width - 0.5),
    });
  }

  return (
    <div
      role="img"
      aria-label="Six building blocks stacked in a pyramid, one for each board role, with President on top"
      onPointerMove={move}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      className={`${css.stage} relative h-[300px] min-w-0 overflow-hidden sm:h-[400px] sm:overflow-visible`}
    >
      <div className="absolute left-1/2 top-[62%] scale-[.68] [transform-style:preserve-3d] sm:scale-100">
        <div className={css.tilt} style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}>
          <div className={css.sway}>
            <div
              className={`${css.grid} absolute -left-[280px] -top-[170px] h-[340px] w-[560px] rounded-[40px]`}
              style={{ backgroundColor: floor, "--line": line, transform: "translateY(48px) rotateX(90deg)" } as React.CSSProperties}
            />
            {BLOCKS.map((b) => (
              <div
                key={b.name}
                className={`${css.block} absolute -left-[66px] -top-[44px] h-[88px] w-[132px]`}
                style={{ transform: `translate3d(${b.x}px, ${b.y}px, 0)` }}
              >
                <div className={`${css.drop} h-[88px] w-[132px]`} style={{ animationDelay: `${b.delay}s` }}>
                  <div
                    className="absolute inset-0 flex items-center justify-center rounded-md p-2 text-center text-[17px] font-bold leading-[1.15]"
                    style={{ background: b.front, color: b.ink, transform: "translateZ(55px)" }}
                  >
                    {b.name}
                  </div>
                  <div className="absolute left-[11px] top-0 h-[88px] w-[110px] rounded" style={{ background: b.side, transform: "rotateY(90deg) translateZ(66px)" }} />
                  <div className="absolute left-0 top-[-11px] h-[110px] w-[132px] rounded" style={{ background: b.top, transform: "rotateX(90deg) translateZ(44px)" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
