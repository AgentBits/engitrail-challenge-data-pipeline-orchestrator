import { expect, it } from "vitest";
import { MemoryStateStore } from "../src/memory";

it("the memory store starts empty and keeps a copy of every save", async () => {
  const store = new MemoryStateStore();
  expect(await store.load()).toBeNull();
  const state = { completed: ["2026-01-01"] };
  await store.save(state);
  state.completed.push("2026-01-02");
  expect(await store.load()).toEqual({ completed: ["2026-01-01"] });
  await store.save({ completed: ["2026-01-01", "2026-01-02"] });
  expect(store.saves).toEqual([
    { completed: ["2026-01-01"] },
    { completed: ["2026-01-01", "2026-01-02"] },
  ]);
  expect(await new MemoryStateStore({ completed: ["2025-12-31"] }).load()).toEqual({
    completed: ["2025-12-31"],
  });
});
