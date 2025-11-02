import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  decimal,
  text,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table - required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Wallet connections for users (MetaMask addresses)
export const wallets = pgTable("wallets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  address: varchar("address", { length: 42 }).notNull().unique(), // Ethereum address (0x...)
  network: varchar("network", { length: 50 }).notNull().default('sepolia'), // sepolia, mumbai, etc.
  isActive: varchar("is_active").notNull().default('true'), // 'true' or 'false' as string
  createdAt: timestamp("created_at").defaultNow(),
});

// User balances for each stablecoin
export const balances = pgTable("balances", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  walletId: varchar("wallet_id").notNull().references(() => wallets.id, { onDelete: 'cascade' }),
  token: varchar("token", { length: 10 }).notNull(), // USDT, USDC, DAI
  amount: decimal("amount", { precision: 18, scale: 6 }).notNull().default('0'), // Balance with 6 decimals
  yieldEarned: decimal("yield_earned", { precision: 18, scale: 6 }).notNull().default('0'), // Total yield earned
  lastYieldUpdate: timestamp("last_yield_update").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Transaction history
export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  walletId: varchar("wallet_id").notNull().references(() => wallets.id, { onDelete: 'cascade' }),
  type: varchar("type", { length: 20 }).notNull(), // deposit, withdraw, yield
  token: varchar("token", { length: 10 }).notNull(), // USDT, USDC, DAI
  amount: decimal("amount", { precision: 18, scale: 6 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default('pending'), // pending, completed, failed
  txHash: varchar("tx_hash", { length: 66 }), // Blockchain transaction hash
  network: varchar("network", { length: 50 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Platform settings (APY rates, etc.)
export const platformSettings = pgTable("platform_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: varchar("key", { length: 50 }).notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Define relations
export const usersRelations = relations(users, ({ many }) => ({
  wallets: many(wallets),
  balances: many(balances),
  transactions: many(transactions),
}));

export const walletsRelations = relations(wallets, ({ one, many }) => ({
  user: one(users, {
    fields: [wallets.userId],
    references: [users.id],
  }),
  balances: many(balances),
  transactions: many(transactions),
}));

export const balancesRelations = relations(balances, ({ one }) => ({
  user: one(users, {
    fields: [balances.userId],
    references: [users.id],
  }),
  wallet: one(wallets, {
    fields: [balances.walletId],
    references: [wallets.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
  wallet: one(wallets, {
    fields: [transactions.walletId],
    references: [wallets.id],
  }),
}));

// Zod schemas for validation
export const insertWalletSchema = createInsertSchema(wallets).omit({
  id: true,
  createdAt: true,
});

export const insertBalanceSchema = createInsertSchema(balances).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastYieldUpdate: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const depositWithdrawSchema = z.object({
  walletId: z.string(),
  token: z.enum(['USDT', 'USDC', 'DAI']),
  amount: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0;
  }, "Amount must be a positive number"),
});

// TypeScript types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Wallet = typeof wallets.$inferSelect;
export type InsertWallet = z.infer<typeof insertWalletSchema>;
export type Balance = typeof balances.$inferSelect;
export type InsertBalance = z.infer<typeof insertBalanceSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type DepositWithdrawInput = z.infer<typeof depositWithdrawSchema>;
export type PlatformSetting = typeof platformSettings.$inferSelect;
