// An in-memory state store, for tests and local runs. Already built: don't change this file.
import type { BackfillState, StateStore } from "./types";

/** Keeps the state in memory, and a copy of every state saved in `saves`, oldest first. */
export class MemoryStateStore implements StateStore {
  saves: BackfillState[] = [];
  constructor(private state: BackfillState | null = null) {}
  async load(): Promise<BackfillState | null> {
    return this.state && { completed: [...this.state.completed] };
  }
  async save(state: BackfillState): Promise<void> {
    this.state = { completed: [...state.completed] };
    this.saves.push({ completed: [...state.completed] });
  }
}
