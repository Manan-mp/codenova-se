import { sql, relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  preferences: jsonb("preferences").$type<UserPreferences>().default({
    theme: "dark",
    fontSize: "medium",
    fontFamily: "jetbrains",
    highContrast: false,
  }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Projects table for user's coding projects
export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  description: text("description"),
  language: varchar("language").notNull().default("javascript"),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Files table for project files
export const files = pgTable("files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  content: text("content").default(""),
  language: varchar("language").notNull().default("javascript"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Code execution history
export const executions = pgTable("executions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fileId: varchar("file_id").references(() => files.id, { onDelete: "set null" }),
  code: text("code").notNull(),
  language: varchar("language").notNull(),
  output: text("output"),
  error: text("error"),
  executionTime: integer("execution_time"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
  executions: many(executions),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
  files: many(files),
}));

export const filesRelations = relations(files, ({ one }) => ({
  project: one(projects, {
    fields: [files.projectId],
    references: [projects.id],
  }),
}));

export const executionsRelations = relations(executions, ({ one }) => ({
  user: one(users, {
    fields: [executions.userId],
    references: [users.id],
  }),
  file: one(files, {
    fields: [executions.fileId],
    references: [files.id],
  }),
}));

// Types
export interface UserPreferences {
  theme: "light" | "dark" | "high-contrast-light" | "high-contrast-dark";
  fontSize: "small" | "medium" | "large";
  fontFamily: "jetbrains" | "fira" | "opendyslexic";
  highContrast: boolean;
}

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertProject = typeof projects.$inferInsert;
export type Project = typeof projects.$inferSelect;

export type InsertFile = typeof files.$inferInsert;
export type File = typeof files.$inferSelect;

export type InsertExecution = typeof executions.$inferInsert;
export type Execution = typeof executions.$inferSelect;

// Zod schemas for validation
export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFileSchema = createInsertSchema(files).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updatePreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "high-contrast-light", "high-contrast-dark"]).optional(),
  fontSize: z.enum(["small", "medium", "large"]).optional(),
  fontFamily: z.enum(["jetbrains", "fira", "opendyslexic"]).optional(),
  highContrast: z.boolean().optional(),
});

export type UpdatePreferences = z.infer<typeof updatePreferencesSchema>;
