import { expect, it } from "vitest";
import { backfill } from "../../../src/backfill";
import { DagError } from "../../../src/errors";
import { MemoryStateStore } from "../../../src/memory";
import { runDag } from "../../../src/run";
import type { Task } from "../../../src/types";

const noSleep = async () => {};

/** Tasks that record their id (and date) in `log` when they run. */
function tasks(spec: Record<string, string[]>, log: string[]): Task[] {
  return Object.entries(spec).map(([id, deps]) => ({
    id,
    deps,
    run: async (ctx) => void log.push(ctx.date ? `${ctx.date} ${id}` : id),
  }));
}

it("runs tasks in dependency order, smallest id first", async () => {
  const log: string[] = [];
  const result = await runDag(
    tasks({ load: ["clean"], clean: ["extract"], extract: [], audit: [] }, log),
    { maxParallel: 1, sleep: noSleep },
  );
  expect(log).toEqual(["audit", "extract", "clean", "load"]);
  expect(result.ok).toBe(true);
  expect(result.tasks.load).toEqual({ status: "succeeded", attempts: 1 });
});

it("rejects a cycle and names it", async () => {
  const log: string[] = [];
  const run = runDag(tasks({ a: ["b"], b: ["c"], c: ["a"] }, log), { sleep: noSleep });
  await expect(run).rejects.toBeInstanceOf(DagError);
  await expect(run).rejects.toThrow("a -> b -> c -> a");
  expect(log).toEqual([]);
});

it("backfills one day at a time and saves each day", async () => {
  const log: string[] = [];
  const store = new MemoryStateStore();
  const result = await backfill(tasks({ extract: [], load: ["extract"] }, log), {
    from: "2026-02-27",
    to: "2026-03-01",
    store,
    sleep: noSleep,
  });
  expect(log).toEqual([
    "2026-02-27 extract",
    "2026-02-27 load",
    "2026-02-28 extract",
    "2026-02-28 load",
    "2026-03-01 extract",
    "2026-03-01 load",
  ]);
  expect(result.completed).toEqual(["2026-02-27", "2026-02-28", "2026-03-01"]);
  expect(store.saves.at(-1)).toEqual({ completed: result.completed });
});
