// Checking the DAG and putting it in order. The README gives the rules.
import { DagError } from "./errors";
import type { Task } from "./types";

/**
 * Build me. Checks the tasks and returns their ids in the order they would run one at a time:
 * a task comes after all its deps, and among the tasks that could go next, the smallest id first.
 *
 * Hints:
 * - Check in this order: duplicate ids, then unknown deps, then cycles. Throw a DagError.
 * - For a cycle, name it: the ids around it from its smallest id, following deps, and back to
 *   the start, like ["a", "b", "c", "a"] when a depends on b, b on c and c on a.
 */
export function validateDag(tasks: Task[]): string[] {
  throw new Error("validateDag isn't built yet");
}
