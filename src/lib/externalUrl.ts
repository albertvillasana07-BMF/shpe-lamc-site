/**
 * Makes a pasted link safe to use: adds the missing "https://" (so
 * "www.linkedin.com/in/you" works) and ignores anything that isn't a web link.
 */
export function externalUrl(value: string | null | undefined): string | null {
  const v = (value ?? "").trim();
  if (!v) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
  try {
    const url = new URL(withScheme);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
