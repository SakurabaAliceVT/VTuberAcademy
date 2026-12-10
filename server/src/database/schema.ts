import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  foreignKey,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").defaultRandom().notNull();
const createdAt = () => timestamp("created_at", { withTimezone: true }).defaultNow().notNull();

export const academies = pgTable("academies", {
  id: id().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  type: text("type").notNull(),
  status: text("status").notNull(),
  createdAt: createdAt(),
  lastActivityAt: timestamp("last_activity_at", { withTimezone: true }),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  version: integer("version").default(1).notNull(),
}, (table) => [
  unique("academies_name_unique").on(table.name),
  check("academies_version_positive", sql`${table.version} > 0`),
]);

export const divisions = pgTable("divisions", {
  id: id(), academyId: uuid("academy_id").notNull().references(() => academies.id),
  kind: text("kind").notNull(), label: text("label").notNull(), capacity: integer("capacity").notNull(),
}, (table) => [
  primaryKey({ columns: [table.academyId, table.id] }),
  unique("divisions_academy_kind_unique").on(table.academyId, table.kind),
  check("divisions_capacity_positive", sql`${table.capacity} > 0 AND ${table.capacity} % 2 = 0`),
]);

export const grades = pgTable("grades", {
  id: id(), academyId: uuid("academy_id").notNull(), divisionId: uuid("division_id").notNull(), number: integer("number").notNull(),
}, (table) => [
  primaryKey({ columns: [table.academyId, table.id] }),
  unique("grades_division_number_unique").on(table.academyId, table.divisionId, table.number),
  foreignKey({ columns: [table.academyId, table.divisionId], foreignColumns: [divisions.academyId, divisions.id], name: "grades_division_tenant_fk" }),
]);

export const classes = pgTable("classes", {
  id: id(), academyId: uuid("academy_id").notNull(), gradeId: uuid("grade_id").notNull(), label: text("label").notNull(),
  numericFallback: integer("numeric_fallback"), renamed: boolean("renamed").default(false).notNull(), rosterId: uuid("roster_id"), version: integer("version").default(1).notNull(),
}, (table) => [
  primaryKey({ columns: [table.academyId, table.id] }),
  unique("classes_grade_label_unique").on(table.academyId, table.gradeId, table.label),
  foreignKey({ columns: [table.academyId, table.gradeId], foreignColumns: [grades.academyId, grades.id], name: "classes_grade_tenant_fk" }),
]);

export const slots = pgTable("slots", {
  id: id(), academyId: uuid("academy_id").notNull(), classId: uuid("class_id").notNull(), attendanceNo: integer("attendance_no").notNull(),
  originalIndex: integer("original_index").notNull(), overrideName: jsonb("override_name"), overrideGender: text("override_gender"), status: text("status").notNull(), version: integer("version").default(1).notNull(),
}, (table) => [
  primaryKey({ columns: [table.academyId, table.id] }),
  unique("slots_class_attendance_unique").on(table.academyId, table.classId, table.attendanceNo),
  unique("slots_class_original_index_unique").on(table.academyId, table.classId, table.originalIndex),
  foreignKey({ columns: [table.academyId, table.classId], foreignColumns: [classes.academyId, classes.id], name: "slots_class_tenant_fk" }),
  check("slots_attendance_positive", sql`${table.attendanceNo} > 0 AND ${table.originalIndex} > 0`),
]);

export type AcademyScopedTables = typeof divisions | typeof grades | typeof classes | typeof slots;
