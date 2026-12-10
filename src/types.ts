// Shared types for the orchestrator. Already built: don't change this file.

/** What a task's run() is given. */
export interface TaskContext {
  /** The logical day being processed ("YYYY-MM-DD"), or null outside a backfill. */
  date: string | null;
  /** 1 for the first try, 2 for the first retry, and so on. */
  attempt: number;
}

/** One task in the DAG. run() fails by throwing or rejecting. */
export interface Task {
  id: string;
  /** The ids of the tasks that must succeed before this one starts. */
  deps: string[];
  run(ctx: TaskContext): Promise<void> | void;
}

/** Waits `ms` milliseconds. Tests pass a fake one, so nothing really waits. */
export type Sleep = (ms: number) => Promise<void>;

export interface RunOptions {
  /** At most this many tasks in progress at once (a whole number, 1 or more). Default 4. */
  maxParallel?: number;
  /** Retries after the first try. Default 2, so at most 3 tries. */
  maxRetries?: number;
  /** The wait before the first retry. Default 1000. */
  baseDelayMs?: number;
  /** No wait is longer than this. Default 60000. */
  maxDelayMs?: number;
  /** Default: a real wait with setTimeout. */
  sleep?: Sleep;
  /** Passed to every task as ctx.date. Default null. */
  date?: string | null;
}

export interface TaskOutcome {
  status: "succeeded" | "failed" | "skipped";
  /** How many times run() was called: 0 for a skipped task. */
  attempts: number;
  /** For a failed task, the message of the last error. */
  error?: string;
}

export interface RunResult {
  /** True when every task succeeded. */
  ok: boolean;
  /** One entry for every task, by id. */
  tasks: Record<string, TaskOutcome>;
}

/** The backfill's saved progress: every day that has fully succeeded, in date order. */
export interface BackfillState {
  completed: string[];
}

/** Where the backfill keeps its progress between runs. load() gives null the first time. */
export interface StateStore {
  load(): Promise<BackfillState | null>;
  save(state: BackfillState): Promise<void>;
}

export interface BackfillOptions extends Omit<RunOptions, "date"> {
  /** The first day, "YYYY-MM-DD". */
  from: string;
  /** The last day, inclusive. Default: yesterday, the day before clock()'s UTC date. */
  to?: string;
  /** Default: () => new Date(). */
  clock?: () => Date;
  store: StateStore;
}

export interface BackfillResult {
  /** Days run and completed by this call, in order. */
  completed: string[];
  /** Days in the range that the saved state already had, so they didn't run. */
  alreadyDone: string[];
  /** The day that failed (the backfill stopped there), or null. */
  failed: string | null;
  /** The RunResult of every day this call ran, including the failed one. */
  results: Record<string, RunResult>;
}
