ALTER TABLE "identity_conflict_enrollments" DROP CONSTRAINT "identity_conflict_enrollments_account_fk";
--> statement-breakpoint
ALTER TABLE "identity_conflict_enrollments" DROP CONSTRAINT "identity_conflict_enrollments_conflict_tenant_fk";
--> statement-breakpoint
ALTER TABLE "identity_conflict_enrollments" DROP CONSTRAINT "identity_conflict_enrollments_enrollment_tenant_fk";
--> statement-breakpoint
ALTER TABLE "identity_conflict_enrollments" ADD COLUMN "listener_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_conflict_reference_unique" UNIQUE("academy_id","id","identity_conflict_id");--> statement-breakpoint
ALTER TABLE "listener_accounts" ADD CONSTRAINT "listener_accounts_listener_id_unique" UNIQUE("listener_id","id");--> statement-breakpoint
ALTER TABLE "identity_conflict_enrollments" ADD CONSTRAINT "identity_conflict_enrollments_account_listener_fk" FOREIGN KEY ("listener_id","original_account_id") REFERENCES "public"."listener_accounts"("listener_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "identity_conflict_enrollments" ADD CONSTRAINT "identity_conflict_enrollments_conflict_tenant_fk" FOREIGN KEY ("academy_id","listener_id","conflict_id") REFERENCES "public"."identity_conflicts"("academy_id","listener_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "identity_conflict_enrollments" ADD CONSTRAINT "identity_conflict_enrollments_enrollment_tenant_fk" FOREIGN KEY ("academy_id","enrollment_id","conflict_id") REFERENCES "public"."enrollments"("academy_id","id","identity_conflict_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
