DROP INDEX "enrollments_active_listener_unique";--> statement-breakpoint
ALTER TABLE "enrollments" ADD COLUMN "identity_conflict" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_listener_fk" FOREIGN KEY ("listener_id") REFERENCES "public"."listeners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "enrollments_active_listener_unique" ON "enrollments" USING btree ("academy_id","listener_id") WHERE "enrollments"."status" = 'ACTIVE' AND "enrollments"."identity_conflict" = false;--> statement-breakpoint
ALTER TABLE "admission_requests" ADD CONSTRAINT "admission_requests_status_valid" CHECK ("admission_requests"."status" IN ('PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED'));--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_status_valid" CHECK ("enrollments"."status" IN ('ACTIVE', 'WITHDRAWN', 'REVOKED'));--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_status_valid" CHECK ("jobs"."status" IN ('PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED'));--> statement-breakpoint
ALTER TABLE "operators" ADD CONSTRAINT "operators_status_valid" CHECK ("operators"."status" IN ('ACTIVE', 'SUSPENDED', 'REMOVED'));--> statement-breakpoint
ALTER TABLE "rosters" ADD CONSTRAINT "rosters_status_valid" CHECK ("rosters"."status" IN ('GENERATING', 'READY', 'RESERVED', 'ASSIGNED', 'FAILED'));