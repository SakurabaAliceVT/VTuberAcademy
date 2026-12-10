import type {
  DisplayQueueName,
  DisplayQueueSnapshot,
  DisplayQueueStore,
  JsonValue
} from "../display-queue-port.js";

function emptySnapshot<TPayload extends JsonValue>(): DisplayQueueSnapshot<TPayload> {
  return { nextSequence: 1, pending: [], active: null };
}

function cloneSnapshot<TPayload extends JsonValue>(
  snapshot: DisplayQueueSnapshot<TPayload>
): DisplayQueueSnapshot<TPayload> {
  return structuredClone(snapshot);
}

export class InMemoryDisplayQueueStore implements DisplayQueueStore {
  private readonly snapshots = new Map<DisplayQueueName, DisplayQueueSnapshot>();
  private readonly tails = new Map<DisplayQueueName, Promise<void>>();

  async read<TPayload extends JsonValue>(
    queue: DisplayQueueName
  ): Promise<DisplayQueueSnapshot<TPayload>> {
    await this.tails.get(queue);
    const snapshot = this.snapshots.get(queue) ?? emptySnapshot<TPayload>();
    return cloneSnapshot(snapshot as DisplayQueueSnapshot<TPayload>);
  }

  async transact<TPayload extends JsonValue, TResult>(
    queue: DisplayQueueName,
    update: (
      current: DisplayQueueSnapshot<TPayload>
    ) => { readonly snapshot: DisplayQueueSnapshot<TPayload>; readonly result: TResult }
  ): Promise<TResult> {
    const previous = this.tails.get(queue) ?? Promise.resolve();
    let release = (): void => undefined;
    const ticket = previous.then(() => new Promise<void>((resolve) => { release = resolve; }));
    this.tails.set(queue, ticket);
    await previous;
    try {
      const stored = this.snapshots.get(queue) ?? emptySnapshot<TPayload>();
      const current = cloneSnapshot(stored as DisplayQueueSnapshot<TPayload>);
      const { snapshot, result } = update(current);
      this.snapshots.set(queue, cloneSnapshot(snapshot));
      return structuredClone(result);
    } finally {
      release();
    }
  }
}
