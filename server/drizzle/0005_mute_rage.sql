CREATE TABLE "identity_conflict_enrollments" (
	"academy_id" uuid NOT NULL,
	"conflict_id" uuid NOT NULL,
	"enrollment_id" uuid NOT NULL,
	"original_account_id" uuid NOT NULL,
	CONSTRAINT "identity_conflict_enrollments_academy_id_conflict_id_enrollment_id_pk" PRIMARY KEY("academy_id","conflict_id","enrollment_id")
);
--> statement-breakpoint
CREATE TABLE "identity_conflicts" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"academy_id" uuid NOT NULL,
	"listener_id" uuid NOT NULL,
	"status" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone,
	CONSTRAINT "identity_conflicts_academy_id_id_pk" PRIMARY KEY("academy_id","id"),
	CONSTRAINT "identity_conflicts_academy_listener_id_unique" UNIQUE("academy_id","listener_id","id"),
	CONSTRAINT "identity_conflicts_status_valid" CHECK ("identity_conflicts"."status" IN ('OPEN', 'RESOLVED'))
);
--> statement-breakpoint
ALTER TABLE "enrollments" RENAME COLUMN "identity_conflict" TO "identity_conflict_id";--> statement-breakpoint
ALTER TABLE "enrollments" ALTER COLUMN "identity_conflict_id" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "enrollments" ALTER COLUMN "identity_conflict_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "enrollments" ALTER COLUMN "identity_conflict_id" TYPE uuid USING NULL;--> statement-breakpoint
DROP INDEX "enrollments_active_listener_unique";--> statement-breakpoint
ALTER TABLE "identity_conflict_enrollments" ADD CONSTRAINT "identity_conflict_enrollments_conflict_tenant_fk" FOREIGN KEY ("academy_id","conflict_id") REFERENCES "public"."identity_conflicts"("academy_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "identity_conflict_enrollments" ADD CONSTRAINT "identity_conflict_enrollments_enrollment_tenant_fk" FOREIGN KEY ("academy_id","enrollment_id") REFERENCES "public"."enrollments"("academy_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "identity_conflict_enrollments" ADD CONSTRAINT "identity_conflict_enrollments_account_fk" FOREIGN KEY ("original_account_id") REFERENCES "public"."listener_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "identity_conflicts" ADD CONSTRAINT "identity_conflicts_listener_fk" FOREIGN KEY ("listener_id") REFERENCES "public"."listeners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "identity_conflicts_open_listener_unique" ON "identity_conflicts" USING btree ("academy_id","listener_id") WHERE "identity_conflicts"."status" = 'OPEN';--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_identity_conflict_tenant_fk" FOREIGN KEY ("academy_id","listener_id","identity_conflict_id") REFERENCES "public"."identity_conflicts"("academy_id","listener_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "enrollments_active_listener_unique" ON "enrollments" USING btree ("academy_id","listener_id") WHERE "enrollments"."status" = 'ACTIVE' AND "enrollments"."identity_conflict_id" IS NULL;
