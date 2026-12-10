// Running the DAG once. The README gives the rules.
import { retryDelay } from "./backoff";
import { validateDag } from "./graph";
import type { RunOptions, RunResult, Task } from "./types";

/**
 * Build me. Runs every task once its deps have succeeded, at most maxParallel at a time.
 *
 * Hints:
 * - validateDag first: a bad DAG throws before anything runs.
 * - Whenever a slot is free, start the ready tasks with the smallest ids first.
 * - A failed try waits retryDelay(...) with the injected sleep, then tries again; the task keeps
 *   its slot while it waits.
 * - When a task is out of retries it has failed, and every task downstream of it is skipped.
 * - Never use setTimeout or any real timer: all waiting goes through options.sleep.
 */
export async function runDag(tasks: Task[], options: RunOptions = {}): Promise<RunResult> {
  throw new Error("runDag isn't built yet");
}
