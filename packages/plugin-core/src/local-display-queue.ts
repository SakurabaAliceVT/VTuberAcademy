import type {
  DisplayQueueIdFactory,
  DisplayQueueItem,
  DisplayQueueName,
  DisplayQueueReceipt,
  DisplayQueueSnapshot,
  LocalPersistencePort,
  JsonValue
} from "./display-queue-port.js";

export class LocalDisplayQueue {
  constructor(
    private readonly store: LocalPersistencePort,
    private readonly idFactory: DisplayQueueIdFactory
  ) {}

  snapshot<TPayload extends JsonValue = JsonValue>(
    queue: DisplayQueueName
  ): Promise<DisplayQueueSnapshot<TPayload>> {
    return this.store.read<TPayload>(queue);
  }

  enqueue<TPayload extends JsonValue>(
    queue: DisplayQueueName,
    payload: TPayload
  ): Promise<DisplayQueueItem<TPayload>> {
    return this.store.transact<TPayload, DisplayQueueItem<TPayload>>(queue, (current) => {
      const item: DisplayQueueItem<TPayload> = {
        queue,
        id: this.idFactory.create(),
        sequence: current.nextSequence,
        payload: structuredClone(payload)
      };
      return {
        snapshot: {
          nextSequence: current.nextSequence + 1,
          pending: [...current.pending, item],
          active: current.active
        },
        result: item
      };
    });
  }

  activateNext<TPayload extends JsonValue = JsonValue>(
    queue: DisplayQueueName
  ): Promise<DisplayQueueItem<TPayload> | null> {
    return this.store.transact<TPayload, DisplayQueueItem<TPayload> | null>(queue, (current) => {
      if (current.active !== null) {
        return { snapshot: current, result: current.active };
      }
      const [next, ...remaining] = current.pending;
      if (next === undefined) {
        return { snapshot: current, result: null };
      }
      const snapshot: DisplayQueueSnapshot<TPayload> = {
        nextSequence: current.nextSequence,
        pending: remaining,
        active: next
      };
      return { snapshot, result: next };
    });
  }

  acknowledge(queue: DisplayQueueName, receipt: DisplayQueueReceipt): Promise<boolean> {
    return this.store.transact<JsonValue, boolean>(queue, (current) => {
      const active = current.active;
      if (
        active === null ||
        receipt.queue !== queue ||
        active.queue !== queue ||
        active.id !== receipt.id ||
        active.sequence !== receipt.sequence
      ) {
        return { snapshot: current, result: false };
      }
      return {
        snapshot: { ...current, active: null },
        result: true
      };
    });
  }

  clearPending(queue: DisplayQueueName): Promise<number> {
    return this.store.transact<JsonValue, number>(queue, (current) => ({
      snapshot: { ...current, pending: [] },
      result: current.pending.length
    }));
  }
}
