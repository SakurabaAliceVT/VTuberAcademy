import type { DisplayQueueName, DisplayQueueReceipt, DisplayQueueSnapshot, JsonValue } from "./display-queue-port.js";

/** Normalized, transient signal. Raw SDK payloads and comment text must not cross into persistence. */
export interface OneCommeEvent {
  readonly kind: "comment" | "member" | "other";
  readonly receivedAt: string;
  readonly platformUserId?: string;
  readonly displayName?: string;
  readonly text?: string;
}

/** The SDK adapter is a boundary only; SDK capabilities and event shapes remain T31-unverified. */
export interface OneCommeEventSource {
  subscribe(listener: (event: OneCommeEvent) => void): Promise<() => Promise<void> | void>;
}

/** Domain policy consumes normalized transient events and emits commands; it owns no SDK or I/O. */
export interface LocalEventHandler {
  handle(event: OneCommeEvent): Promise<void>;
}

/** Main server communication stays REST/polling-oriented and carries no stream transport contract. */
export interface AcademyServerClient {
  poll<TResponse extends JsonValue>(path: string, cursor?: string): Promise<TResponse>;
  post<TRequest extends JsonValue, TResponse extends JsonValue>(path: string, body: TRequest): Promise<TResponse>;
}

/** Neutral snapshot/ACK operations consumed by OBS clients; deliberately names no wire protocol. */
export interface ObsDisplayPort {
  readQueue<TPayload extends JsonValue>(queue: DisplayQueueName): Promise<DisplayQueueSnapshot<TPayload>>;
  acknowledge(queue: DisplayQueueName, receipt: DisplayQueueReceipt): Promise<boolean>;
}

/** Browser source and custom dock are separate authorization/presentation roles over the neutral port. */
export interface ObsBrowserSourcePort extends ObsDisplayPort {
  readonly role: "browser-source";
}

export interface ObsCustomDockPort extends ObsDisplayPort {
  readonly role: "custom-dock";
  clearPending(queue: DisplayQueueName): Promise<number>;
}
