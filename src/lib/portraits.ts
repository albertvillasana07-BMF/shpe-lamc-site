/**
 * Cut-out versions (no background) of the board's headshots, matched by the
 * uploaded file's name. When someone uploads a new headshot it won't be in
 * this list, and the site just shows the regular photo.
 */
const CUTOUTS: Record<string, string> = {
  "1792134356148-cropped.jpg": "albert",
  "1792134473145-cropped.jpg": "yoltic",
  "1792134555969-cropped.jpg": "marvyn",
  "1792134513402-cropped.jpg": "lopez",
  "1792134201832-cropped.jpg": "vanessa",
  "1792134251193-cropped.jpg": "ryan",
  "1792137200785-cropped.jpg": "vincent",
};

export function portrait(url: string | null | undefined): string | null {
  if (!url) return null;
  const cutout = CUTOUTS[url.split("/").pop() ?? ""];
  return cutout ? `/images/board/${cutout}.webp` : url;
}
