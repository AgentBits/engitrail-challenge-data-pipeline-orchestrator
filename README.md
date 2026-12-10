# EngiTrail data challenge: A pipeline orchestrator

A practice challenge from the [EngiTrail](https://engitrail.com) data track. Level: **Advanced**.
Interview type: **coding**.

## The problem

A data team runs its nightly pipeline (extract from three systems, clean, join, load the
warehouse, refresh the dashboards) from a shell script that runs every step one after another.
It takes four hours because nothing runs in parallel. When one extract hits a network blip the
whole night fails, and when a step really is broken the script carries on and loads half-built
tables into the warehouse. Last month someone added a step that depended on itself by mistake and
the script hung. Now the team needs to reload the last 90 days after a bug fix, and the only way
is to run the script 90 times by hand and remember which days worked.

Build a small orchestrator: it runs a DAG (directed acyclic graph) of tasks in dependency order
with limited parallelism, retries flaky tasks, never runs anything downstream of a real failure,
and backfills a date range one day at a time, resuming where it stopped.

| File              | What's in it                                                                                  |
| ----------------- | --------------------------------------------------------------------------------------------- |
| `src/types.ts`    | Already built: `Task`, `TaskContext`, `RunOptions`, `RunResult`, `Sleep`, the backfill types. |
| `src/errors.ts`   | Already built: `DagError`.                                                                    |
| `src/memory.ts`   | Already built: `MemoryStateStore`, for tests.                                                 |
| `src/graph.ts`    | Build `validateDag`.                                                                          |
| `src/backoff.ts`  | Build `retryDelay`.                                                                           |
| `src/run.ts`      | Build `runDag`.                                                                               |
| `src/dates.ts`    | Build `parseDay`, `addDays` and `dayRange`.                                                   |
| `src/backfill.ts` | Build `backfill`.                                                                             |

A task is `{ id, deps, run(ctx) }`. `deps` lists the ids that must **succeed** before it starts.
`run` gets `{ date, attempt }` and fails by throwing or returning a rejected promise.

### Checking the DAG (`src/graph.ts`)

`validateDag(tasks)` throws a `DagError` for the first problem, checked in this order:

| Reason         | When                                                                                                       | Message                                     |
| -------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `duplicate-id` | Two tasks have the same id.                                                                                | `duplicate task id "extract"`               |
| `unknown-dep`  | A task depends on an id that isn't there (the smallest such task id first, then its smallest unknown dep). | `task "load" depends on unknown task "cln"` |
| `cycle`        | Following deps leads back to a task.                                                                       | `cycle: a -> b -> c -> a`                   |

Set `task` (and `dep` for `unknown-dep`) on the error. For a cycle, `cycle` lists the ids around
it **starting and ending at the smallest id in it**, following deps: `["a", "b", "c", "a"]` means
`a` depends on `b`, `b` on `c` and `c` on `a`. A task that depends on itself is `["x", "x"]`. If
there are several cycles, name any one. A dep listed twice counts once.

It returns the ids in the order they would run **one at a time**: each task after all its deps,
and among the tasks that could go next, the smallest id first (ids compare by character code).

### Running (`src/backoff.ts`, `src/run.ts`)

`runDag(tasks, options)` checks the DAG first (a bad one throws before any task runs; so does a
`maxParallel` that isn't a whole number of 1 or more, with a `RangeError`), then:

1. **Ready:** a task is ready when every one of its deps has succeeded.
2. **Parallelism:** at most `maxParallel` tasks are in progress at once (default 4). Whenever a
   slot is free, start ready tasks **smallest id first**. Start a task by calling its `run` straight
   away (don't wait for a timer).
3. **Retries:** when a try fails and the task has retries left (`maxRetries`, default 2, so at most
   3 tries), wait `retryDelay(k)` before retry `k` (1 for the first retry):
   `baseDelayMs × 2^(k − 1)`, capped at `maxDelayMs` (defaults 1000 and 60000), then try again with
   `ctx.attempt` one higher. A task **keeps its slot** while it waits. All waiting goes through the
   injected `sleep`, once before each retry and never otherwise; never use a real timer.
4. **Failure:** a task out of retries has `failed`, with the last error's message. Every task that
   depends on it, directly or further down, is `skipped`: it never runs (0 attempts). Tasks that
   don't depend on it carry on.
5. **Result:** `{ ok, tasks }`, where `tasks` has an entry for every task:
   `{ status, attempts }`, plus `error` for a failed one. `ok` is true when every task succeeded.

Every task gets `ctx.date` from `options.date` (default `null`).

### Backfilling (`src/dates.ts`, `src/backfill.ts`)

Days are written `YYYY-MM-DD` and are UTC calendar days. `parseDay` accepts only real days in
exactly that form (`2024-02-29` yes; `2023-02-29`, `2026-13-01` and `2026-1-5` no, each a
`RangeError`). `addDays(day, n)` moves by whole days (n may be negative), across months, years and
leap days. `dayRange(from, to)` lists every day from `from` to `to`, both included, and is `[]`
when `from` is after `to`.

`backfill(tasks, { from, to?, clock?, store, ...runOptions })`:

1. **Check first:** the dates and the DAG, before anything runs or is saved.
2. **The range:** from `from` to `to`, inclusive. Without `to`, the backfill runs to **yesterday**:
   the day before the UTC date of `clock()` (the injected clock; the real one only when none is
   given), because today isn't over yet.
3. **The state record:** `store.load()` gives `{ completed: [...] }`, the days that have fully
   succeeded, or `null` on the first run. A day in `completed` is not run again (it goes in
   `alreadyDone`).
4. **One day at a time:** for each other day, in date order, run the whole DAG with
   `ctx.date` set to that day (`runDag` with `date`). The next day starts only after this one
   has finished.
5. **Saving:** when a day's run is `ok`, add the day to `completed` (kept in date order, no
   repeats; days already there, even outside the range, stay) and `store.save` it **before**
   starting the next day. One save per completed day.
6. **Failure:** when a day's run isn't `ok`, stop: don't save it and don't run later days. Run the
   backfill again (after fixing the problem) and it picks up from that day.

It returns `{ completed, alreadyDone, failed, results }`: the days this call completed, the days
it skipped as already done, the day that failed (or `null`), and the `RunResult` of every day it
ran.

## Constraints

- Use only Node's built-ins; no new packages.
- Change only `src/graph.ts`, `src/backoff.ts`, `src/run.ts`, `src/dates.ts` and
  `src/backfill.ts`, and keep the names and types of their exports. Don't change the other files
  in `src/` or the tests.
- No real waiting and no real clock when one is injected: every wait goes through `sleep`, and
  "yesterday" comes from `clock`.
- Never more than `maxParallel` tasks in progress; a retrying task keeps its slot.
- A task downstream of a failure never runs.

## Done means

- Cycles, self-dependencies, unknown deps and duplicate ids are refused with the messages above,
  and a cycle is named, before anything runs.
- Tasks run after their deps, ready tasks start smallest id first, and in-progress tasks never
  exceed `maxParallel` (and do reach it when there's enough work).
- Failed tries are retried with capped exponential backoff through `sleep`; a task out of retries
  fails and everything downstream is skipped while independent tasks finish.
- A backfill runs each day in order with `ctx.date`, saves each completed day, skips days already
  completed, stops at a failed day, resumes from it, and defaults `to` to yesterday by the clock.
- The starter tests and the template's own tests pass, and `npm run typecheck` is clean.

## Getting started

New to this? You need [Node.js](https://nodejs.org) 22.18 or newer. Then:

```sh
npm ci
npm test            # the starter tests fail until you build the five modules
npm run typecheck
```

1. On GitHub, click **Use this template** to make your own copy of this repository.
2. In EngiTrail, open the challenge and connect your copy.
3. Plan your approach on the challenge's Plan board, then build it on the branch EngiTrail
   creates and open a pull request.

When you submit, EngiTrail runs these tests plus extra checks of the same rules on the commit you
submit. Their code isn't shown, so build to the rules above rather than to the tests.
