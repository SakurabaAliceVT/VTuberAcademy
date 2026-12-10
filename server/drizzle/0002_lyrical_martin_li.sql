CREATE TABLE "admission_requests" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"academy_id" uuid NOT NULL,
	"owner_operator_id" uuid NOT NULL,
	"platform" text NOT NULL,
	"external_id" text NOT NULL,
	"display_name" text NOT NULL,
	"avatar_ref" text,
	"status" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"confirmed_enrollment_id" uuid,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "admission_requests_academy_id_id_pk" PRIMARY KEY("academy_id","id")
);
--> statement-breakpoint
CREATE TABLE "enrollments" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"academy_id" uuid NOT NULL,
	"listener_id" uuid NOT NULL,
	"slot_id" uuid NOT NULL,
	"name" jsonb NOT NULL,
	"kana" jsonb NOT NULL,
	"gender" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"origin_account_id" uuid,
	"status" text NOT NULL,
	"photo_id" uuid,
	CONSTRAINT "enrollments_academy_id_id_pk" PRIMARY KEY("academy_id","id")
);
--> statement-breakpoint
CREATE TABLE "idempotency" (
	"actor_id" uuid NOT NULL,
	"operation" text NOT NULL,
	"key" text NOT NULL,
	"request_hash" text NOT NULL,
	"result_ref" jsonb,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "idempotency_actor_id_operation_key_pk" PRIMARY KEY("actor_id","operation","key")
);
--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" text NOT NULL,
	"academy_id" uuid,
	"payload" jsonb NOT NULL,
	"status" text NOT NULL,
	"attempt" integer DEFAULT 0 NOT NULL,
	"next_run_at" timestamp with time zone NOT NULL,
	"lease_until" timestamp with time zone,
	"creation_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "jobs_attempt_nonnegative" CHECK ("jobs"."attempt" >= 0)
);
--> statement-breakpoint
CREATE TABLE "listener_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"listener_id" uuid NOT NULL,
	"platform" text NOT NULL,
	"external_id" text NOT NULL,
	"display_name" text NOT NULL,
	"avatar_ref" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listener_accounts_platform_external_unique" UNIQUE("platform","external_id")
);
--> statement-breakpoint
CREATE TABLE "listeners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"birth_month" integer,
	"birth_day" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listeners_birth_month_valid" CHECK ("listeners"."birth_month" IS NULL OR "listeners"."birth_month" BETWEEN 1 AND 12),
	CONSTRAINT "listeners_birth_day_valid" CHECK ("listeners"."birth_day" IS NULL OR "listeners"."birth_day" BETWEEN 1 AND 31)
);
--> statement-breakpoint
CREATE TABLE "operators" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"account_id" uuid NOT NULL,
	"academy_id" uuid NOT NULL,
	"enrollment_id" uuid,
	"status" text NOT NULL,
	CONSTRAINT "operators_academy_id_id_pk" PRIMARY KEY("academy_id","id"),
	CONSTRAINT "operators_account_id_unique" UNIQUE("account_id")
);
--> statement-breakpoint
CREATE TABLE "rosters" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"academy_id" uuid NOT NULL,
	"division_id" uuid NOT NULL,
	"creation_id" uuid NOT NULL,
	"object_key" text NOT NULL,
	"sha256" text NOT NULL,
	"capacity" integer NOT NULL,
	"status" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rosters_academy_id_id_pk" PRIMARY KEY("academy_id","id"),
	CONSTRAINT "rosters_creation_id_unique" UNIQUE("academy_id","creation_id"),
	CONSTRAINT "rosters_object_key_unique" UNIQUE("academy_id","object_key"),
	CONSTRAINT "rosters_capacity_positive" CHECK ("rosters"."capacity" > 0)
);
--> statement-breakpoint
ALTER TABLE "admission_requests" ADD CONSTRAINT "admission_requests_owner_tenant_fk" FOREIGN KEY ("academy_id","owner_operator_id") REFERENCES "public"."operators"("academy_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_slot_tenant_fk" FOREIGN KEY ("academy_id","slot_id") REFERENCES "public"."slots"("academy_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_academy_fk" FOREIGN KEY ("academy_id") REFERENCES "public"."academies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listener_accounts" ADD CONSTRAINT "listener_accounts_listener_id_listeners_id_fk" FOREIGN KEY ("listener_id") REFERENCES "public"."listeners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rosters" ADD CONSTRAINT "rosters_division_tenant_fk" FOREIGN KEY ("academy_id","division_id") REFERENCES "public"."divisions"("academy_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "admission_requests_pending_identity_unique" ON "admission_requests" USING btree ("academy_id","platform","external_id") WHERE "admission_requests"."status" = 'PENDING';--> statement-breakpoint
CREATE UNIQUE INDEX "enrollments_active_slot_unique" ON "enrollments" USING btree ("academy_id","slot_id") WHERE "enrollments"."status" = 'ACTIVE';--> statement-breakpoint
CREATE UNIQUE INDEX "enrollments_active_listener_unique" ON "enrollments" USING btree ("academy_id","listener_id") WHERE "enrollments"."status" = 'ACTIVE';--> statement-breakpoint
CREATE INDEX "enrollments_listener_idx" ON "enrollments" USING btree ("listener_id");--> statement-breakpoint
CREATE INDEX "jobs_claim_idx" ON "jobs" USING btree ("status","next_run_at","lease_until","id");--> statement-breakpoint
CREATE UNIQUE INDEX "jobs_creation_id_unique" ON "jobs" USING btree ("creation_id") WHERE "jobs"."creation_id" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_roster_tenant_fk" FOREIGN KEY ("academy_id","roster_id") REFERENCES "public"."rosters"("academy_id","id") ON DELETE no action ON UPDATE no action;