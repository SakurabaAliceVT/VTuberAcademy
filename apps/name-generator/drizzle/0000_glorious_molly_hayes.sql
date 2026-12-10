CREATE TABLE "generation_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"idempotency_key" text NOT NULL,
	"request_hash" text NOT NULL,
	"status" text NOT NULL,
	"input" jsonb NOT NULL,
	"result" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ack_at" timestamp with time zone,
	"error_code" text,
	"lease_until" timestamp with time zone,
	CONSTRAINT "generation_requests_idempotency_key_unique" UNIQUE("idempotency_key"),
	CONSTRAINT "generation_requests_id_request_unique" UNIQUE("id","idempotency_key"),
	CONSTRAINT "generation_requests_status_valid" CHECK ("generation_requests"."status" IN ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'ACKNOWLEDGED'))
);
