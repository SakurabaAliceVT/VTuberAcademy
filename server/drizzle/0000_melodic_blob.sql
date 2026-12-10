CREATE TABLE "academies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"type" text NOT NULL,
	"status" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_activity_at" timestamp with time zone,
	"deleted_at" timestamp with time zone,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "academies_slug_unique" UNIQUE("slug"),
	CONSTRAINT "academies_version_positive" CHECK ("academies"."version" > 0)
);
--> statement-breakpoint
CREATE TABLE "classes" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"academy_id" uuid NOT NULL,
	"grade_id" uuid NOT NULL,
	"label" text NOT NULL,
	"numeric_fallback" integer,
	"renamed" boolean DEFAULT false NOT NULL,
	"roster_id" uuid,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "classes_academy_id_id_pk" PRIMARY KEY("academy_id","id"),
	CONSTRAINT "classes_grade_label_unique" UNIQUE("academy_id","grade_id","label")
);
--> statement-breakpoint
CREATE TABLE "divisions" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"academy_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"label" text NOT NULL,
	"capacity" integer NOT NULL,
	CONSTRAINT "divisions_academy_id_id_pk" PRIMARY KEY("academy_id","id"),
	CONSTRAINT "divisions_academy_kind_unique" UNIQUE("academy_id","kind"),
	CONSTRAINT "divisions_capacity_positive" CHECK ("divisions"."capacity" > 0 AND "divisions"."capacity" % 2 = 0)
);
--> statement-breakpoint
CREATE TABLE "grades" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"academy_id" uuid NOT NULL,
	"division_id" uuid NOT NULL,
	"number" integer NOT NULL,
	CONSTRAINT "grades_academy_id_id_pk" PRIMARY KEY("academy_id","id"),
	CONSTRAINT "grades_division_number_unique" UNIQUE("academy_id","division_id","number")
);
--> statement-breakpoint
CREATE TABLE "slots" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"academy_id" uuid NOT NULL,
	"class_id" uuid NOT NULL,
	"attendance_no" integer NOT NULL,
	"original_index" integer NOT NULL,
	"override_name" jsonb,
	"override_gender" text,
	"status" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "slots_academy_id_id_pk" PRIMARY KEY("academy_id","id"),
	CONSTRAINT "slots_class_attendance_unique" UNIQUE("academy_id","class_id","attendance_no"),
	CONSTRAINT "slots_class_original_index_unique" UNIQUE("academy_id","class_id","original_index"),
	CONSTRAINT "slots_attendance_positive" CHECK ("slots"."attendance_no" > 0 AND "slots"."original_index" > 0)
);
--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_grade_tenant_fk" FOREIGN KEY ("academy_id","grade_id") REFERENCES "public"."grades"("academy_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "divisions" ADD CONSTRAINT "divisions_academy_id_academies_id_fk" FOREIGN KEY ("academy_id") REFERENCES "public"."academies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grades" ADD CONSTRAINT "grades_division_tenant_fk" FOREIGN KEY ("academy_id","division_id") REFERENCES "public"."divisions"("academy_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slots" ADD CONSTRAINT "slots_class_tenant_fk" FOREIGN KEY ("academy_id","class_id") REFERENCES "public"."classes"("academy_id","id") ON DELETE no action ON UPDATE no action;