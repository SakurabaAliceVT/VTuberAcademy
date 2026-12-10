export interface ApiErrorResponse {
  code: string;
  message: string;
  requestId: string;
  fieldErrors?: Readonly<Record<string, unknown>>;
}
