/**
 * Which days of the week a dish is cooked. Days are stored as numbers,
 * 0 = Sunday … 6 = Saturday (the same numbering as JavaScript's getDay()).
 * An empty list means no schedule is set, and nothing is shown.
 */
export const WEEK_DAYS = [
  { value: 1, short: "Mon", long: "Monday" },
  { value: 2, short: "Tue", long: "Tuesday" },
  { value: 3, short: "Wed", long: "Wednesday" },
  { value: 4, short: "Thu", long: "Thursday" },
  { value: 5, short: "Fri", long: "Friday" },
  { value: 6, short: "Sat", long: "Saturday" },
  { value: 0, short: "Sun", long: "Sunday" },
] as const;

/** Monday-first position of a day, so the week reads Mon … Sun. */
function weekPosition(day: number) {
  return (day + 6) % 7;
}

export function normalizeDays(days: readonly number[] | null | undefined): number[] {
  if (!days) return [];
  const unique = new Set(days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6));
  return [...unique].sort((a, b) => weekPosition(a) - weekPosition(b));
}

function shortName(day: number) {
  return WEEK_DAYS.find((d) => d.value === day)!.short;
}

/** "Every day", "Monday", "Sat & Sun", "Mon–Fri", "Mon, Wed & Fri". */
export function formatDays(days: readonly number[] | null | undefined): string {
  const sorted = normalizeDays(days);
  if (sorted.length === 0) return "";
  if (sorted.length === 7) return "Every day";
  if (sorted.length === 1) return WEEK_DAYS.find((d) => d.value === sorted[0])!.long;

  // Group consecutive days (Mon-first) so Mon, Tue, Wed, Thu reads Mon–Thu.
  const groups: number[][] = [];
  for (const day of sorted) {
    const last = groups[groups.length - 1];
    if (last && weekPosition(day) === weekPosition(last[last.length - 1]) + 1) last.push(day);
    else groups.push([day]);
  }
  const parts = groups.flatMap((group) =>
    group.length >= 3
      ? [`${shortName(group[0])}–${shortName(group[group.length - 1])}`]
      : group.map(shortName),
  );
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(", ")} & ${parts[parts.length - 1]}`;
}

/** The line shown under a dish, e.g. "Sat & Sun · 8–11 AM". Empty when nothing is set. */
export function formatAvailability(item: {
  available_days?: number[] | null;
  available_time?: string | null;
}): string {
  const days = formatDays(item.available_days);
  const time = item.available_time?.trim() ?? "";
  if (days && time) return `${days} · ${time}`;
  return days || time;
}
