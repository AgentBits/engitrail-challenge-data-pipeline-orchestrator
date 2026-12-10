// The error for a DAG that can't run. Already built: don't change this file.

export type DagProblem = "duplicate-id" | "unknown-dep" | "cycle";

export class DagError extends Error {
  constructor(
    readonly reason: DagProblem,
    message: string,
    /** The task the problem is about (for duplicate-id and unknown-dep). */
    readonly task: string | null = null,
    /** For unknown-dep: the dep that doesn't exist. */
    readonly dep: string | null = null,
    /** For cycle: the ids around it, starting and ending at the same id, like ["a", "b", "a"]. */
    readonly cycle: string[] = [],
  ) {
    super(message);
    this.name = "DagError";
  }
}
