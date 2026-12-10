import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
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
  check("academies_status_valid", sql`${table.status} IN ('ACTIVE', 'SUSPENDED', 'PENDING_DELETION')`),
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

export const rosters = pgTable("rosters", {
  id: id(), academyId: uuid("academy_id").notNull(), divisionId: uuid("division_id").notNull(),
  creationId: uuid("creation_id").notNull(), objectKey: text("object_key").notNull(), sha256: text("sha256").notNull(),
  capacity: integer("capacity").notNull(), status: text("status").notNull(), createdAt: createdAt(),
}, (table) => [
  primaryKey({ columns: [table.academyId, table.id] }),
  unique("rosters_creation_id_unique").on(table.academyId, table.creationId),
  unique("rosters_object_key_unique").on(table.academyId, table.objectKey),
  foreignKey({ columns: [table.academyId, table.divisionId], foreignColumns: [divisions.academyId, divisions.id], name: "rosters_division_tenant_fk" }),
  check("rosters_capacity_positive", sql`${table.capacity} > 0`),
  check("rosters_status_valid", sql`${table.status} IN ('GENERATING', 'READY', 'RESERVED', 'ASSIGNED', 'FAILED')`),
]);

export const classes = pgTable("classes", {
  id: id(), academyId: uuid("academy_id").notNull(), gradeId: uuid("grade_id").notNull(), label: text("label").notNull(),
  numericFallback: integer("numeric_fallback"), renamed: boolean("renamed").default(false).notNull(), rosterId: uuid("roster_id"), version: integer("version").default(1).notNull(),
}, (table) => [
  primaryKey({ columns: [table.academyId, table.id] }),
  unique("classes_grade_label_unique").on(table.academyId, table.gradeId, table.label),
  foreignKey({ columns: [table.academyId, table.gradeId], foreignColumns: [grades.academyId, grades.id], name: "classes_grade_tenant_fk" }),
  foreignKey({ columns: [table.academyId, table.rosterId], foreignColumns: [rosters.academyId, rosters.id], name: "classes_roster_tenant_fk" }),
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
  check("slots_status_valid", sql`${table.status} IN ('AVAILABLE', 'OCCUPIED', 'RESERVED', 'REGENERATION_PENDING')`),
]);

export const listeners = pgTable("listeners", {
  id: id().primaryKey(), birthMonth: integer("birth_month"), birthDay: integer("birth_day"), createdAt: createdAt(),
}, (table) => [
  check("listeners_birth_month_valid", sql`${table.birthMonth} IS NULL OR ${table.birthMonth} BETWEEN 1 AND 12`),
  check("listeners_birth_day_valid", sql`${table.birthDay} IS NULL OR ${table.birthDay} BETWEEN 1 AND 31`),
]);

export const identityConflicts = pgTable("identity_conflicts", {
  id: id(), academyId: uuid("academy_id").notNull(), listenerId: uuid("listener_id").notNull(),
  status: text("status").notNull(), createdAt: createdAt(), resolvedAt: timestamp("resolved_at", { withTimezone: true }),
}, (table) => [
  primaryKey({ columns: [table.academyId, table.id] }),
  unique("identity_conflicts_academy_listener_id_unique").on(table.academyId, table.listenerId, table.id),
  foreignKey({ columns: [table.listenerId], foreignColumns: [listeners.id], name: "identity_conflicts_listener_fk" }),
  uniqueIndex("identity_conflicts_open_listener_unique").on(table.academyId, table.listenerId).where(sql`${table.status} = 'OPEN'`),
  check("identity_conflicts_status_valid", sql`${table.status} IN ('OPEN', 'RESOLVED')`),
]);

export const listenerAccounts = pgTable("listener_accounts", {
  id: id().primaryKey(), listenerId: uuid("listener_id").notNull().references(() => listeners.id),
  platform: text("platform").notNull(), externalId: text("external_id").notNull(),
  displayName: text("display_name").notNull(), avatarRef: text("avatar_ref"), createdAt: createdAt(),
}, (table) => [
  unique("listener_accounts_platform_external_unique").on(table.platform, table.externalId),
  unique("listener_accounts_listener_id_unique").on(table.listenerId, table.id),
]);

export const operators = pgTable("operators", {
  id: id(), accountId: uuid("account_id").notNull(), academyId: uuid("academy_id").notNull(),
  enrollmentId: uuid("enrollment_id"), status: text("status").notNull(),
}, (table) => [
  primaryKey({ columns: [table.academyId, table.id] }),
  unique("operators_account_id_unique").on(table.accountId),
  foreignKey({ columns: [table.academyId, table.enrollmentId], foreignColumns: [enrollments.academyId, enrollments.id], name: "operators_enrollment_tenant_fk" }),
  check("operators_status_valid", sql`${table.status} IN ('ACTIVE', 'SUSPENDED', 'REMOVED')`),
]);

export const enrollments = pgTable("enrollments", {
  id: id(), academyId: uuid("academy_id").notNull(), listenerId: uuid("listener_id").notNull(), slotId: uuid("slot_id").notNull(),
  name: jsonb("name").notNull(), kana: jsonb("kana").notNull(), gender: text("gender").notNull(), admittedAt: createdAt(),
  originAccountId: uuid("origin_account_id"), status: text("status").notNull(), photoId: uuid("photo_id"),
  identityConflictId: uuid("identity_conflict_id"),
}, (table) => [
  primaryKey({ columns: [table.academyId, table.id] }),
  foreignKey({ columns: [table.academyId, table.slotId], foreignColumns: [slots.academyId, slots.id], name: "enrollments_slot_tenant_fk" }),
  foreignKey({ columns: [table.listenerId], foreignColumns: [listeners.id], name: "enrollments_listener_fk" }),
  foreignKey({ columns: [table.academyId, table.listenerId, table.identityConflictId], foreignColumns: [identityConflicts.academyId, identityConflicts.listenerId, identityConflicts.id], name: "enrollments_identity_conflict_tenant_fk" }),
  unique("enrollments_conflict_reference_unique").on(table.academyId, table.id, table.identityConflictId),
  uniqueIndex("enrollments_active_slot_unique").on(table.academyId, table.slotId).where(sql`${table.status} = 'ACTIVE'`),
  uniqueIndex("enrollments_active_listener_unique").on(table.academyId, table.listenerId).where(sql`${table.status} = 'ACTIVE' AND ${table.identityConflictId} IS NULL`),
  index("enrollments_listener_idx").on(table.listenerId),
  check("enrollments_status_valid", sql`${table.status} IN ('ACTIVE', 'WITHDRAWN', 'REVOKED')`),
  check("enrollments_conflict_active_only", sql`${table.identityConflictId} IS NULL OR ${table.status} = 'ACTIVE'`),
]);

export const identityConflictEnrollments = pgTable("identity_conflict_enrollments", {
  academyId: uuid("academy_id").notNull(), conflictId: uuid("conflict_id").notNull(), listenerId: uuid("listener_id").notNull(), enrollmentId: uuid("enrollment_id").notNull(),
  originalAccountId: uuid("original_account_id").notNull(),
}, (table) => [
  primaryKey({ columns: [table.academyId, table.conflictId, table.enrollmentId] }),
  foreignKey({ columns: [table.academyId, table.listenerId, table.conflictId], foreignColumns: [identityConflicts.academyId, identityConflicts.listenerId, identityConflicts.id], name: "identity_conflict_enrollments_conflict_tenant_fk" }),
  foreignKey({ columns: [table.academyId, table.enrollmentId, table.conflictId], foreignColumns: [enrollments.academyId, enrollments.id, enrollments.identityConflictId], name: "identity_conflict_enrollments_enrollment_tenant_fk" }),
  foreignKey({ columns: [table.listenerId, table.originalAccountId], foreignColumns: [listenerAccounts.listenerId, listenerAccounts.id], name: "identity_conflict_enrollments_account_listener_fk" }),
]);

export const admissionRequests = pgTable("admission_requests", {
  id: id(), academyId: uuid("academy_id").notNull(), ownerOperatorId: uuid("owner_operator_id").notNull(),
  platform: text("platform").notNull(), externalId: text("external_id").notNull(), displayName: text("display_name").notNull(),
  avatarRef: text("avatar_ref"), status: text("status").notNull(), receivedAt: createdAt(), confirmedEnrollmentId: uuid("confirmed_enrollment_id"),
  version: integer("version").default(1).notNull(),
}, (table) => [
  primaryKey({ columns: [table.academyId, table.id] }),
  foreignKey({ columns: [table.academyId, table.ownerOperatorId], foreignColumns: [operators.academyId, operators.id], name: "admission_requests_owner_tenant_fk" }),
  foreignKey({ columns: [table.academyId, table.confirmedEnrollmentId], foreignColumns: [enrollments.academyId, enrollments.id], name: "admission_requests_enrollment_tenant_fk" }),
  uniqueIndex("admission_requests_pending_identity_unique").on(table.academyId, table.platform, table.externalId).where(sql`${table.status} = 'PENDING'`),
  check("admission_requests_status_valid", sql`${table.status} IN ('PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED')`),
]);

export const idempotencyRecords = pgTable("idempotency", {
  actorId: uuid("actor_id").notNull(), operation: text("operation").notNull(), key: text("key").notNull(),
  requestHash: text("request_hash").notNull(), resultRef: jsonb("result_ref"), expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, (table) => [primaryKey({ columns: [table.actorId, table.operation, table.key] })]);

export const jobs = pgTable("jobs", {
  id: id().primaryKey(), type: text("type").notNull(), academyId: uuid("academy_id"), payload: jsonb("payload").notNull(),
  status: text("status").notNull(), attempt: integer("attempt").default(0).notNull(), nextRunAt: timestamp("next_run_at", { withTimezone: true }).notNull(),
  leaseUntil: timestamp("lease_until", { withTimezone: true }), creationId: uuid("creation_id"), createdAt: createdAt(),
}, (table) => [
  foreignKey({ columns: [table.academyId], foreignColumns: [academies.id], name: "jobs_academy_fk" }),
  index("jobs_claim_idx").on(table.status, table.nextRunAt, table.leaseUntil, table.id),
  uniqueIndex("jobs_creation_id_unique").on(table.creationId).where(sql`${table.creationId} IS NOT NULL`),
  check("jobs_attempt_nonnegative", sql`${table.attempt} >= 0`),
  check("jobs_status_valid", sql`${table.status} IN ('PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED')`),
]);

export type AcademyScopedTables = typeof divisions | typeof grades | typeof classes | typeof slots;
