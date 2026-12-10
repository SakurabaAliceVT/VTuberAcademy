import { describe, expect, it } from "vitest";
import type { DisplayQueueName, DisplayQueueSnapshot, DisplayQueueStore, JsonValue } from "./display-queue-port.js";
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

    expect(await queue.acknowledge("permit", { queue: "permit", id: second.id, sequence: second.sequence })).toBe(false);
    expect(await queue.acknowledge("permit", { queue: "permit", id: "", sequence: first.sequence })).toBe(false);
    expect(await queue.acknowledge("permit", { queue: "permit", id: first.id, sequence: 0 })).toBe(false);
    expect(await queue.acknowledge("permit", { queue: "permit", id: first.id, sequence: first.sequence + 1 })).toBe(false);
    expect(await queue.acknowledge("permit", first)).toBe(true);
    expect(await queue.acknowledge("permit", first)).toBe(false);
    expect(await queue.activateNext("permit")).toEqual(second);
  });

  it("does not let an acknowledgement through another queue update the active item", async () => {
    const queue = new LocalDisplayQueue(new InMemoryDisplayQueueStore(), { create: () => "same-id" });
    const permit = await queue.enqueue("permit", { label: "permit" });
    const card = await queue.enqueue("card", { label: "card" });
    await queue.activateNext("permit");
    await queue.activateNext("card");

    expect(card.id).toBe(permit.id);
    expect(card.sequence).toBe(permit.sequence);
    expect(await queue.acknowledge("card", permit)).toBe(false);
    expect(await queue.snapshot("permit")).toMatchObject({ active: permit });
    expect(await queue.snapshot("card")).toMatchObject({ active: card });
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

  it("serializes concurrent activation and acknowledgement so an item is completed once", async () => {
    const queue = createQueue();
    const item = await queue.enqueue("permit", { label: "once" });
    const activations = await Promise.all(Array.from({ length: 8 }, () => queue.activateNext("permit")));
    expect(activations).toEqual(Array.from({ length: 8 }, () => item));
    const acknowledgements = await Promise.all(Array.from({ length: 8 }, () => queue.acknowledge("permit", item)));
    expect(acknowledgements.filter(Boolean)).toHaveLength(1);
    expect(await queue.snapshot("permit")).toMatchObject({ active: null, pending: [] });
  });

  it("keeps the last committed state when a store transaction fails", async () => {
    class FailingStore implements DisplayQueueStore {
      private readonly inner = new InMemoryDisplayQueueStore();
      failNext = false;
      read<TPayload extends JsonValue>(name: DisplayQueueName): Promise<DisplayQueueSnapshot<TPayload>> {
        return this.inner.read<TPayload>(name);
      }
      transact<TPayload extends JsonValue, TResult>(
        name: DisplayQueueName,
        update: (current: DisplayQueueSnapshot<TPayload>) => { snapshot: DisplayQueueSnapshot<TPayload>; result: TResult }
      ): Promise<TResult> {
        if (this.failNext) {
          this.failNext = false;
          return Promise.reject(new Error("simulated write failure"));
        }
        return this.inner.transact(name, update);
      }
    }
    const store = new FailingStore();
    const queue = new LocalDisplayQueue(store, new SequenceIdFactory());
    const before = await queue.enqueue("card", { label: "committed" });
    const prior = await queue.snapshot("card");
    store.failNext = true;
    await expect(queue.enqueue("card", { label: "not committed" })).rejects.toThrow("simulated write failure");
    expect(await queue.snapshot("card")).toEqual(prior);
    expect(await queue.activateNext("card")).toEqual(before);
  });

  it("restores an active item when a client reconnects to the same store", async () => {
    const store = new InMemoryDisplayQueueStore();
    const firstClient = new LocalDisplayQueue(store, new SequenceIdFactory());
    const active = await firstClient.enqueue("permit", { label: "restore" });
    await firstClient.activateNext("permit");

    const reconnectedClient = new LocalDisplayQueue(store, new SequenceIdFactory());
    expect(await reconnectedClient.snapshot("permit")).toMatchObject({ active });
    expect(await reconnectedClient.activateNext("permit")).toEqual(active);
  });
});
