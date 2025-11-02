import {
  users,
  wallets,
  balances,
  transactions,
  platformSettings,
  type User,
  type UpsertUser,
  type Wallet,
  type InsertWallet,
  type Balance,
  type InsertBalance,
  type Transaction,
  type InsertTransaction,
  type PlatformSetting,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Wallet operations
  getWalletByUserId(userId: string): Promise<Wallet | undefined>;
  getWalletByAddress(address: string): Promise<Wallet | undefined>;
  createWallet(wallet: InsertWallet): Promise<Wallet>;
  updateWallet(id: string, updates: Partial<InsertWallet>): Promise<Wallet>;

  // Balance operations
  getBalancesByUserId(userId: string): Promise<Balance[]>;
  getBalance(userId: string, walletId: string, token: string): Promise<Balance | undefined>;
  createBalance(balance: InsertBalance): Promise<Balance>;
  updateBalance(id: string, amount: string, yieldEarned: string): Promise<Balance>;

  // Transaction operations
  getTransactionsByUserId(userId: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction>;

  // Platform settings
  getSetting(key: string): Promise<PlatformSetting | undefined>;
  setSetting(key: string, value: string): Promise<PlatformSetting>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Wallet operations
  async getWalletByUserId(userId: string): Promise<Wallet | undefined> {
    const [wallet] = await db
      .select()
      .from(wallets)
      .where(and(eq(wallets.userId, userId), eq(wallets.isActive, 'true')))
      .limit(1);
    return wallet;
  }

  async getWalletByAddress(address: string): Promise<Wallet | undefined> {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.address, address));
    return wallet;
  }

  async createWallet(walletData: InsertWallet): Promise<Wallet> {
    const [wallet] = await db.insert(wallets).values(walletData).returning();
    return wallet;
  }

  async updateWallet(id: string, updates: Partial<InsertWallet>): Promise<Wallet> {
    const [wallet] = await db
      .update(wallets)
      .set(updates)
      .where(eq(wallets.id, id))
      .returning();
    return wallet;
  }

  // Balance operations
  async getBalancesByUserId(userId: string): Promise<Balance[]> {
    return await db.select().from(balances).where(eq(balances.userId, userId));
  }

  async getBalance(userId: string, walletId: string, token: string): Promise<Balance | undefined> {
    const [balance] = await db
      .select()
      .from(balances)
      .where(
        and(
          eq(balances.userId, userId),
          eq(balances.walletId, walletId),
          eq(balances.token, token)
        )
      );
    return balance;
  }

  async createBalance(balanceData: InsertBalance): Promise<Balance> {
    const [balance] = await db.insert(balances).values(balanceData).returning();
    return balance;
  }

  async updateBalance(id: string, amount: string, yieldEarned: string): Promise<Balance> {
    const [balance] = await db
      .update(balances)
      .set({
        amount,
        yieldEarned,
        lastYieldUpdate: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(balances.id, id))
      .returning();
    return balance;
  }

  // Transaction operations
  async getTransactionsByUserId(userId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transactionData: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(transactionData).returning();
    return transaction;
  }

  async updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction> {
    const [transaction] = await db
      .update(transactions)
      .set(updates)
      .where(eq(transactions.id, id))
      .returning();
    return transaction;
  }

  // Platform settings
  async getSetting(key: string): Promise<PlatformSetting | undefined> {
    const [setting] = await db
      .select()
      .from(platformSettings)
      .where(eq(platformSettings.key, key));
    return setting;
  }

  async setSetting(key: string, value: string): Promise<PlatformSetting> {
    const [setting] = await db
      .insert(platformSettings)
      .values({ key, value })
      .onConflictDoUpdate({
        target: platformSettings.key,
        set: { value, updatedAt: new Date() },
      })
      .returning();
    return setting;
  }
}

export const storage = new DatabaseStorage();
