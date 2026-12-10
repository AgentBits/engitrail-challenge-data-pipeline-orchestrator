// Calendar days as "YYYY-MM-DD" strings. The README gives the rules.

/**
 * Build me. Checks that `day` is a real calendar day written "YYYY-MM-DD" (so "2024-02-29" is
 * fine and "2023-02-29", "2026-13-01" and "2026-1-5" are not) and returns it. Otherwise throws a
 * RangeError.
 */
export function parseDay(day: string): string {
  throw new Error("parseDay isn't built yet");
}

/** Build me. The day `n` days after `day` (n may be negative), as "YYYY-MM-DD". */
export function addDays(day: string, n: number): string {
  throw new Error("addDays isn't built yet");
}

/** Build me. Every day from `from` to `to`, both included, in order; [] when from is after to. */
export function dayRange(from: string, to: string): string[] {
  throw new Error("dayRange isn't built yet");
}
