/** Shared looks for forms and buttons on the dark pages */
export const darkField =
  "mt-1.5 min-h-12 w-full rounded-xl border-[1.5px] !border-[#7F9BC4] bg-[#001433] px-3.5 py-2.5 text-base font-normal text-white placeholder:!text-[#9DB4D6]";
export const darkLabel = "block font-semibold text-white";
export const orangeButton =
  "inline-block rounded-full bg-orange-bright px-7 py-3.5 text-center font-bold text-[#001433] shadow-[0_6px_0_#8E3012] disabled:cursor-wait disabled:opacity-70";
export const bigTitle = "text-[clamp(2.2rem,5.4vw,4rem)] font-extrabold leading-none tracking-tight text-white";
export function chip(on: boolean) {
  return `min-h-11 rounded-full border-2 border-[#8CB4DC] px-4 font-semibold ${on ? "bg-white text-[#001433]" : "text-white hover:bg-white/10"}`;
}
