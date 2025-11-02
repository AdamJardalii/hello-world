import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { depositWithdrawSchema } from "@shared/schema";
import { ZodError } from "zod";
import { blockchainService } from "./blockchainService";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Wallet routes
  app.get('/api/wallet', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const wallet = await storage.getWalletByUserId(userId);
      
      if (!wallet) {
        return res.status(404).json({ message: "No wallet connected" });
      }
      
      res.json(wallet);
    } catch (error) {
      console.error("Error fetching wallet:", error);
      res.status(500).json({ message: "Failed to fetch wallet" });
    }
  });

  app.post('/api/wallet', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { address, network = 'sepolia' } = req.body;

      if (!address) {
        return res.status(400).json({ message: "Wallet address is required" });
      }

      // Check if wallet already exists
      const existingWallet = await storage.getWalletByAddress(address);
      if (existingWallet) {
        return res.status(400).json({ message: "Wallet already connected" });
      }

      // Deactivate existing wallets for this user
      const currentWallet = await storage.getWalletByUserId(userId);
      if (currentWallet) {
        await storage.updateWallet(currentWallet.id, { isActive: 'false' });
      }

      // Create new wallet
      const wallet = await storage.createWallet({
        userId,
        address: address.toLowerCase(),
        network,
        isActive: 'true',
      });

      res.json(wallet);
    } catch (error) {
      console.error("Error creating wallet:", error);
      res.status(500).json({ message: "Failed to create wallet" });
    }
  });

  // Balance routes
  app.get('/api/balances', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const balances = await storage.getBalancesByUserId(userId);
      res.json(balances);
    } catch (error) {
      console.error("Error fetching balances:", error);
      res.status(500).json({ message: "Failed to fetch balances" });
    }
  });

  // Transaction routes
  app.get('/api/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getTransactionsByUserId(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  // Deposit route
  app.post('/api/deposits', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = depositWithdrawSchema.parse(req.body);

      // Get wallet
      const wallet = await storage.getWalletByUserId(userId);
      if (!wallet) {
        return res.status(400).json({ message: "No wallet connected. Please connect your wallet first." });
      }

      // Create transaction
      const transaction = await storage.createTransaction({
        userId,
        walletId: wallet.id,
        type: 'deposit',
        token: data.token,
        amount: data.amount,
        status: 'pending',
        network: wallet.network,
      });

      // Simulate blockchain transaction
      setTimeout(async () => {
        try {
          // Simulate deposit on blockchain
          const result = await blockchainService.simulateDeposit(
            wallet.address,
            data.amount,
            data.token,
            wallet.network
          );

          if (result.success) {
            // Update transaction to completed
            await storage.updateTransaction(transaction.id, {
              status: 'completed',
              txHash: result.txHash,
              completedAt: new Date(),
            });

            // Get or create balance
            let balance = await storage.getBalance(userId, wallet.id, data.token);
            
            if (balance) {
              // Update existing balance
              const newAmount = (parseFloat(balance.amount) + parseFloat(data.amount)).toFixed(6);
              await storage.updateBalance(balance.id, newAmount, balance.yieldEarned);
            } else {
              // Create new balance
              await storage.createBalance({
                userId,
                walletId: wallet.id,
                token: data.token,
                amount: data.amount,
                yieldEarned: '0',
              });
            }
          } else {
            // Update transaction to failed
            await storage.updateTransaction(transaction.id, { status: 'failed' });
          }
        } catch (error) {
          console.error("Error completing deposit:", error);
          // Update transaction to failed
          await storage.updateTransaction(transaction.id, { status: 'failed' });
        }
      }, 2000);

      res.json({
        message: "Deposit initiated successfully",
        transaction,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      console.error("Error processing deposit:", error);
      res.status(500).json({ message: "Failed to process deposit" });
    }
  });

  // Withdrawal route
  app.post('/api/withdrawals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = depositWithdrawSchema.parse(req.body);

      // Get wallet
      const wallet = await storage.getWalletByUserId(userId);
      if (!wallet) {
        return res.status(400).json({ message: "No wallet connected. Please connect your wallet first." });
      }

      // Get balance
      const balance = await storage.getBalance(userId, wallet.id, data.token);
      if (!balance) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      const currentBalance = parseFloat(balance.amount);
      const withdrawAmount = parseFloat(data.amount);

      if (currentBalance < withdrawAmount) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      // Create transaction
      const transaction = await storage.createTransaction({
        userId,
        walletId: wallet.id,
        type: 'withdraw',
        token: data.token,
        amount: data.amount,
        status: 'pending',
        network: wallet.network,
      });

      // Simulate blockchain transaction
      setTimeout(async () => {
        try {
          // Simulate withdrawal on blockchain
          const result = await blockchainService.simulateWithdrawal(
            wallet.address,
            data.amount,
            data.token,
            wallet.network
          );

          if (result.success) {
            // Update transaction to completed
            await storage.updateTransaction(transaction.id, {
              status: 'completed',
              txHash: result.txHash,
              completedAt: new Date(),
            });

            // Update balance
            const newAmount = (currentBalance - withdrawAmount).toFixed(6);
            await storage.updateBalance(balance.id, newAmount, balance.yieldEarned);
          } else {
            // Update transaction to failed
            await storage.updateTransaction(transaction.id, { status: 'failed' });
          }
        } catch (error) {
          console.error("Error completing withdrawal:", error);
          // Update transaction to failed
          await storage.updateTransaction(transaction.id, { status: 'failed' });
        }
      }, 2000);

      res.json({
        message: "Withdrawal initiated successfully",
        transaction,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      console.error("Error processing withdrawal:", error);
      res.status(500).json({ message: "Failed to process withdrawal" });
    }
  });

  // Platform settings route (for APY, etc.)
  app.get('/api/settings/:key', async (req, res) => {
    try {
      const { key } = req.params;
      const setting = await storage.getSetting(key);
      
      if (!setting) {
        return res.status(404).json({ message: "Setting not found" });
      }
      
      res.json(setting);
    } catch (error) {
      console.error("Error fetching setting:", error);
      res.status(500).json({ message: "Failed to fetch setting" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
