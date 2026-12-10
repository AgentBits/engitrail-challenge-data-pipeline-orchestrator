// Backfilling a date range, one logical day at a time. The README gives the rules.
import { addDays, dayRange, parseDay } from "./dates";
import { validateDag } from "./graph";
import { runDag } from "./run";
import type { BackfillOptions, BackfillResult, Task } from "./types";

/**
 * Build me. Runs the whole DAG once for each day from `from` to `to`, in date order, with
 * ctx.date set to that day, skipping the days the store says are already completed.
 *
 * Hints:
 * - Check the dates and the DAG before running anything.
 * - `to` defaults to yesterday: the day before the UTC date of options.clock().
 * - After a day fully succeeds, add it to the state and save it, before starting the next day.
 * - If a day fails, stop there: don't save it and don't run later days.
 */
export async function backfill(tasks: Task[], options: BackfillOptions): Promise<BackfillResult> {
  throw new Error("backfill isn't built yet");
}
