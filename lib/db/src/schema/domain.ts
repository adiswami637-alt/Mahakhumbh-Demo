import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const familiesTable = pgTable(
  "families",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull(),
    head: text("head").notNull(),
    location: text("location").notNull(),
    pincode: text("pincode").notNull(),
    gotra: text("gotra"),
    status: text("status").notNull().default("Pending review"),
    notes: text("notes").notNull().default(""),
    consent: boolean("consent").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    codeUnique: uniqueIndex("families_code_unique").on(table.code),
    statusIndex: index("families_status_idx").on(table.status),
    createdAtIndex: index("families_created_at_idx").on(table.createdAt),
  }),
);

export const membersTable = pgTable(
  "members",
  {
    id: serial("id").primaryKey(),
    familyId: integer("family_id")
      .notNull()
      .references(() => familiesTable.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    gender: text("gender").notNull().default(""),
    age: integer("age").notNull().default(0),
    relationship: text("relationship").notNull().default(""),
    occupation: text("occupation").notNull().default(""),
    employment: text("employment").notNull().default(""),
    qualification: text("qualification").notNull().default(""),
    marriedStatus: text("married_status").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => ({
    familyIndex: index("members_family_id_idx").on(table.familyId),
  }),
);

export const gotrasTable = pgTable(
  "gotras",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    rishi: text("rishi").notNull().default(""),
    lineage: text("lineage").notNull().default(""),
    dwaracharya: text("dwaracharya").notNull().default(""),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    nameUnique: uniqueIndex("gotras_name_unique").on(table.name),
    activeIndex: index("gotras_active_idx").on(table.active),
  }),
);

export const tehsilsTable = pgTable(
  "tehsils",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    abbreviation: text("abbreviation").notNull(),
    district: text("district").notNull(),
    state: text("state").notNull(),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    nameUnique: uniqueIndex("tehsils_name_unique").on(table.name),
    activeIndex: index("tehsils_active_idx").on(table.active),
  }),
);

export const dynamicFieldsTable = pgTable(
  "dynamic_fields",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    type: text("type").notNull().default("Text"),
    required: boolean("required").notNull().default(false),
    public: boolean("public").notNull().default(false),
    admin: boolean("admin").notNull().default(true),
    directory: boolean("directory").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    nameUnique: uniqueIndex("dynamic_fields_name_unique").on(table.name),
    activeIndex: index("dynamic_fields_active_idx").on(table.active),
  }),
);

export const auditLogsTable = pgTable(
  "audit_logs",
  {
    id: serial("id").primaryKey(),
    actorId: text("actor_id").notNull(),
    actorEmail: text("actor_email").notNull(),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    createdAtIndex: index("audit_logs_created_at_idx").on(table.createdAt),
    entityIndex: index("audit_logs_entity_idx").on(table.entity, table.entityId),
  }),
);

export const contactMessagesTable = pgTable(
  "contact_messages",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    message: text("message").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    createdAtIndex: index("contact_messages_created_at_idx").on(table.createdAt),
  }),
);

export type Family = typeof familiesTable.$inferSelect;
export type Member = typeof membersTable.$inferSelect;
export type Gotra = typeof gotrasTable.$inferSelect;
export type Tehsil = typeof tehsilsTable.$inferSelect;
export type DynamicField = typeof dynamicFieldsTable.$inferSelect;
export type AuditLog = typeof auditLogsTable.$inferSelect;
export type ContactMessage = typeof contactMessagesTable.$inferSelect;