import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  preview: text("preview"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").references(() => conversations.id).notNull(),
  role: text("role").notNull(), // 'user' | 'assistant'
  content: text("content").notNull(),
  metadata: jsonb("metadata"), // For storing additional data like code examples, assets, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const gameProjects = pgTable("game_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  gameType: text("game_type"), // '2d-platformer', 'rpg', 'mobile', etc.
  difficultyLevel: text("difficulty_level"), // 'beginner', 'intermediate', 'advanced'
  worldType: text("world_type"), // 'open-world', 'limited', 'linear', 'sandbox'
  scope: text("scope"), // 'small', 'medium', 'large', 'massive'
  progress: jsonb("progress"), // Steps completed, current milestone, etc.
  assets: jsonb("assets"), // Recommended assets list
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertGameProjectSchema = createInsertSchema(gameProjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  worldType: z.enum(['open-world', 'limited', 'linear', 'sandbox']).optional(),
  scope: z.enum(['small', 'medium', 'large', 'massive']).optional(),
});

export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

export type InsertGameProject = z.infer<typeof insertGameProjectSchema>;
export type GameProject = typeof gameProjects.$inferSelect;

// Types for API responses
export type AIResponse = {
  content: string;
  roadmap?: Array<{
    step: number;
    title: string;
    description: string;
    completed?: boolean;
  }>;
  assets?: Array<{
    name: string;
    description: string;
    price: string;
    priceValue: number; // Numeric value for filtering
    url: string;
    category: string;
    essential: boolean; // Whether this asset is required or optional
    alternatives?: Array<{
      name: string;
      price: string;
      priceValue: number;
      url: string;
    }>;
  }>;
  codeExamples?: Array<{
    language: string;
    title: string;
    description: string;
    code: string;
    fileName: string;
    category: 'core' | 'gameplay' | 'ui' | 'utilities' | 'optimization';
  }>;
  codeExample?: {
    language: string;
    title: string;
    code: string;
  };
  skillLevel?: 'beginner' | 'intermediate' | 'advanced';
  worldType?: 'open-world' | 'limited' | 'linear' | 'sandbox';
  scope?: 'small' | 'medium' | 'large' | 'massive';
};
