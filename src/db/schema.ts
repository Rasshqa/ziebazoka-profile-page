import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { SiteContact, SiteCopy, ThemeColors } from "@/lib/schemas/cms";

export const periods = pgTable("periods", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  label: text("label").notNull(),
  cabinetName: text("cabinet_name"),
  heroImageUrl: text("hero_image_url"),
  vision: text("vision"),
  missions: jsonb("missions").$type<string[]>().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  defaultPeriodId: uuid("default_period_id").references(() => periods.id, {
    onDelete: "set null",
  }),
  orgName: text("org_name").notNull(),
  orgFullName: text("org_full_name").notNull(),
  schoolName: text("school_name").notNull(),
  schoolAlias: text("school_alias").notNull(),
  logoUrl: text("logo_url").notNull(),
  themeColors: jsonb("theme_colors").$type<ThemeColors>().notNull(),
  copy: jsonb("copy").$type<SiteCopy>().notNull(),
  contact: jsonb("contact").$type<SiteContact>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const leadershipOfficers = pgTable("leadership_officers", {
  id: uuid("id").defaultRandom().primaryKey(),
  periodId: uuid("period_id")
    .notNull()
    .references(() => periods.id, { onDelete: "cascade" }),
  body: text("body").$type<"MPK" | "OSIS">().notNull(),
  role: text("role").notNull(),
  name: text("name").notNull(),
  photoUrl: text("photo_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const osisSekbids = pgTable("osis_sekbids", {
  id: uuid("id").defaultRandom().primaryKey(),
  periodId: uuid("period_id")
    .notNull()
    .references(() => periods.id, { onDelete: "cascade" }),
  number: integer("number").notNull(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  coordinatorName: text("coordinator_name"),
  coordinatorPhotoUrl: text("coordinator_photo_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const osisSekbidMembers = pgTable("osis_sekbid_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  sekbidId: uuid("sekbid_id")
    .notNull()
    .references(() => osisSekbids.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  photoUrl: text("photo_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const mpkCommissions = pgTable("mpk_commissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  periodId: uuid("period_id")
    .notNull()
    .references(() => periods.id, { onDelete: "cascade" }),
  code: text("code").notNull(),
  name: text("name").notNull(),
  overseesSummary: text("oversees_summary").notNull(),
  overseesAdditional: jsonb("oversees_additional")
    .$type<string[]>()
    .notNull()
    .default([]),
  coordinatorName: text("coordinator_name").notNull(),
  coordinatorPhotoUrl: text("coordinator_photo_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const mpkCommissionSekbids = pgTable(
  "mpk_commission_sekbids",
  {
    commissionId: uuid("commission_id")
      .notNull()
      .references(() => mpkCommissions.id, { onDelete: "cascade" }),
    sekbidId: uuid("sekbid_id")
      .notNull()
      .references(() => osisSekbids.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.commissionId, table.sekbidId] })],
);

export const mpkCommissionMembers = pgTable("mpk_commission_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  commissionId: uuid("commission_id")
    .notNull()
    .references(() => mpkCommissions.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  photoUrl: text("photo_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const programs = pgTable("programs", {
  id: uuid("id").defaultRandom().primaryKey(),
  periodId: uuid("period_id")
    .notNull()
    .references(() => periods.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  organization: text("organization")
    .$type<"OSIS" | "MPK" | "BERSAMA">()
    .notNull(),
  unit: text("unit").notNull(),
  status: text("status")
    .$type<"Direncanakan" | "Berlangsung" | "Selesai">()
    .notNull(),
  schedule: text("schedule"),
  summary: text("summary").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const galleryItems = pgTable("gallery_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  periodId: uuid("period_id")
    .notNull()
    .references(() => periods.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  category: text("category").notNull(),
  date: text("date").notNull(),
  imageUrl: text("image_url").notNull(),
  alt: text("alt").notNull(),
  caption: text("caption"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const adminUsers = pgTable("admin_users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<"SUPER_ADMIN" | "EDITOR">().notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
