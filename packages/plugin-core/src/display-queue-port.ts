export type JsonValue =
  | string
  | number
  | boolean
  | null
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue };

export type DisplayQueueName = "permit" | "card";

export interface DisplayQueueItem<TPayload extends JsonValue = JsonValue> {
  readonly queue: DisplayQueueName;
  readonly id: string;
  readonly sequence: number;
  readonly payload: TPayload;
}

export interface DisplayQueueSnapshot<TPayload extends JsonValue = JsonValue> {
  readonly nextSequence: number;
  readonly pending: readonly DisplayQueueItem<TPayload>[];
  readonly active: DisplayQueueItem<TPayload> | null;
}

export interface DisplayQueueReceipt {
  readonly queue: DisplayQueueName;
  readonly id: string;
  readonly sequence: number;
}

export interface DisplayQueueStore {
  read<TPayload extends JsonValue>(
    queue: DisplayQueueName
  ): Promise<DisplayQueueSnapshot<TPayload>>;
  /** Implementations must serialize updates per queue and persist the returned snapshot atomically. */
  transact<TPayload extends JsonValue, TResult>(
    queue: DisplayQueueName,
    update: (
      current: DisplayQueueSnapshot<TPayload>
    ) => { readonly snapshot: DisplayQueueSnapshot<TPayload>; readonly result: TResult }
  ): Promise<TResult>;
}

/** Plugin-local persistence boundary; SQLite is a future adapter and is not implied here. */
export type LocalPersistencePort = DisplayQueueStore;

export interface DisplayQueueIdFactory {
  create(): string;
}
