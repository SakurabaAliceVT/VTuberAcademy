import { describe, expect, it } from "vitest";
import { LocalDisplayQueue } from "./local-display-queue.js";
import { InMemoryDisplayQueueStore } from "./testing/in-memory-display-queue-store.js";

class SequenceIdFactory {
  private current = 0;

  create(): string {
    this.current += 1;
    return `queue-item-${this.current}`;
  }
}

function createQueue(): LocalDisplayQueue {
  return new LocalDisplayQueue(new InMemoryDisplayQueueStore(), new SequenceIdFactory());
}

describe("LocalDisplayQueue", () => {
  it("keeps FIFO order and allows permit/card queues to progress independently", async () => {
    const queue = createQueue();
    const firstPermit = await queue.enqueue("permit", { label: "first" });
    await queue.enqueue("permit", { label: "second" });
    const firstCard = await queue.enqueue("card", { label: "card" });

    expect(await queue.activateNext("permit")).toEqual(firstPermit);
    expect(await queue.activateNext("permit")).toEqual(firstPermit);
    expect(await queue.activateNext("card")).toEqual(firstCard);
  });

  it("accepts only the active ID and sequence and makes duplicate acknowledgements harmless", async () => {
    const queue = createQueue();
    const first = await queue.enqueue("permit", { label: "first" });
    const second = await queue.enqueue("permit", { label: "second" });
    await queue.activateNext("permit");

    expect(await queue.acknowledge("permit", { id: second.id, sequence: second.sequence })).toBe(false);
    expect(await queue.acknowledge("permit", { id: first.id, sequence: first.sequence + 1 })).toBe(false);
    expect(await queue.acknowledge("permit", first)).toBe(true);
    expect(await queue.acknowledge("permit", first)).toBe(false);
    expect(await queue.activateNext("permit")).toEqual(second);
  });

  it("clears pending entries without removing the active entry", async () => {
    const queue = createQueue();
    const active = await queue.enqueue("card", { label: "active" });
    await queue.enqueue("card", { label: "pending" });
    await queue.activateNext("card");

    expect(await queue.clearPending("card")).toBe(1);
    expect(await queue.snapshot("card")).toMatchObject({ active, pending: [] });
  });

  it("allocates unique increasing sequences for concurrent enqueues", async () => {
    const queue = createQueue();
    const items = await Promise.all(
      Array.from({ length: 20 }, (_, index) => queue.enqueue("permit", { index }))
    );

    expect(items.map((item) => item.sequence).sort((left, right) => left - right)).toEqual(
      Array.from({ length: 20 }, (_, index) => index + 1)
    );
    expect(new Set(items.map((item) => item.id)).size).toBe(20);
  });
});
