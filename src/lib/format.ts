export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** HH:MM:SS in the business timezone (falls back to local). */
export function formatClock(date: Date, timeZone?: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone,
    }).format(date);
  } catch {
    return date.toLocaleTimeString("en-GB", { hour12: false });
  }
}
