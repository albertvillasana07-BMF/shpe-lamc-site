// Reads a scholarship's web page and finds its open and close dates.
// Kept apart from index.ts so it can be tested by itself.

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DATE = /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?\s*,?\s+(20\d{2})\b|\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/gi;
const CLOSE = /deadline|due|clos(?:e|es|ing)|submit(?:ted)? by|apply by|no later than|through|until|ends?\b/gi;
const OPEN = /\bopens?(?:ing)?\b|available|launch(?:es)?|begins?|starts?\b/gi;

export function pageText(html: string) {
  return html
    .replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&ndash;|&mdash;|&#821[12];/g, "-")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

const lastIndex = (text: string, re: RegExp) => {
  let at = -1;
  for (const m of text.matchAll(re)) at = m.index!;
  return at;
};

/** Only trusts dates with a year on them, still ahead, sitting right after a word like "deadline" or "opens". */
export function findDates(text: string, today: string) {
  const limit = `${Number(today.slice(0, 4)) + 2}${today.slice(4)}`;
  let deadline: { date: string; snippet: string } | null = null;
  const opens: string[] = [];

  for (const m of text.matchAll(DATE)) {
    const month = m[1] ? MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1 : Number(m[4]);
    const day = Number(m[2] ?? m[5]);
    const date = `${m[3] ?? m[6]}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (month < 1 || month > 12 || day < 1 || day > 31 || date > limit) continue;

    const before = text.slice(Math.max(0, m.index! - 70), m.index!);
    const close = lastIndex(before, CLOSE);
    const open = lastIndex(before, OPEN);
    if (close < 0 && open < 0) continue;
    if (open > close) opens.push(date);
    else if (date >= today && (!deadline || date < deadline.date)) {
      deadline = { date, snippet: text.slice(Math.max(0, m.index! - 90), m.index! + m[0].length + 30).trim() };
    }
  }
  const best = opens.filter((d) => (deadline ? d < deadline.date && d > `${Number(deadline.date.slice(0, 4)) - 1}${deadline.date.slice(4)}` : d >= today)).sort().pop();
  return { deadline: deadline?.date ?? null, opens: best ?? null, snippet: deadline?.snippet ?? null };
}
