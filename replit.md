# DeFi Vault - Stablecoin Savings Platform

## Project Overview

DeFi Vault is a decentralized finance (DeFi) platform that allows users to save and earn yield on stablecoins (USDT, USDC, DAI) without banks or middlemen. Users can connect their MetaMask wallet, deposit stablecoins, and earn a 5% APY on their deposits with instant withdrawals.

## Architecture

### Frontend (React + TypeScript)
- **Landing Page**: Marketing page with hero section, features, and CTA
- **Dashboard**: Authenticated user interface with:
  - Sidebar navigation
  - Balance cards showing total holdings and yield
  - Deposit/Withdraw forms with MetaMask integration
  - Yield performance chart
  - Transaction history table
  - Wallet information panel

### Backend (Node.js + Express)
- **Replit Auth**: Email/password authentication with OAuth support
- **PostgreSQL Database**: User profiles, wallets, balances, transactions
- **API Routes**: 
  - `/api/auth/user` - Get authenticated user
  - `/api/wallet` - Wallet connection management
  - `/api/balances` - User balances per token
  - `/api/transactions` - Transaction history
  - `/api/deposits` - Deposit operations
  - `/api/withdrawals` - Withdrawal operations

### Blockchain Integration
- **ethers.js**: Ethereum library for blockchain interactions
- **MetaMask**: Browser wallet for user authentication and transactions
- **Testnet Support**: Sepolia (Ethereum) and Mumbai (Polygon) testnets
- **Supported Tokens**: USDT, USDC, DAI

## Key Features

1. **Dual Authentication**:
   - Traditional email/password login via Replit Auth
   - MetaMask wallet connection for blockchain operations

2. **Stablecoin Management**:
   - Deposit USDT, USDC, or DAI
   - Withdraw funds instantly
   - Track balances across multiple tokens

3. **Yield Earning**:
   - 5% APY on all deposits
   - Daily yield calculations
   - Real-time yield tracking

4. **Transaction Tracking**:
   - Complete transaction history
   - Status indicators (pending, completed, failed)
   - Blockchain explorer links

5. **Professional UI**:
   - Dark/light mode support
   - Responsive design (mobile, tablet, desktop)
   - Professional fintech aesthetic
   - Real-time data updates

## Database Schema

### Users Table
- User authentication data from Replit Auth
- Profile information (name, email, avatar)

### Wallets Table
- Connected MetaMask wallet addresses
- Network information (Sepolia, Mumbai)
- Active/inactive status

### Balances Table
- Token balances per user (USDT, USDC, DAI)
- Yield earned tracking
- Last yield update timestamp

### Transactions Table
- Deposit, withdraw, and yield transactions
- Amount, token, status
- Blockchain transaction hash
- Network and timestamps

### Platform Settings Table
- Configuration values (APY rates, etc.)

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL (Neon)
- **Authentication**: Replit Auth (OpenID Connect)
- **Blockchain**: ethers.js, MetaMask SDK
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod validation
- **State Management**: TanStack Query (React Query)

## Design System

### Colors
- Primary: Blue (#3B82F6) - Trust and stability
- Success: Green (#22C55E) - Positive yields
- Warning: Yellow (#EAB308) - Pending states
- Destructive: Red (#EF4444) - Errors and withdrawals

### Typography
- Primary Font: Inter (clean, professional)
- Monospace Font: JetBrains Mono (wallet addresses, hashes)

### Components
- Cards with subtle borders and shadows
- Hover states with elevation effects
- Consistent spacing (4, 6, 8, 12px)
- Professional fintech aesthetic

## User Flow

1. **New User**:
   - Lands on marketing page
   - Clicks "Get Started" → Replit Auth login
   - Redirected to dashboard
   - Connects MetaMask wallet
   - Makes first deposit

2. **Deposit Flow**:
   - Select token (USDT/USDC/DAI)
   - Enter amount
   - View estimated yield
   - Submit transaction
   - Transaction recorded in database

3. **Withdrawal Flow**:
   - Select token to withdraw
   - Enter amount
   - Confirm withdrawal
   - Funds sent to wallet address

## Recent Changes

### November 2024 - Initial MVP
- Complete schema design for users, wallets, balances, transactions
- Full frontend implementation with all pages and components
- Design system configured (colors, typography, spacing)
- MetaMask integration hooks
- Beautiful landing page with features showcase
- Comprehensive dashboard with all metrics and charts
- Deposit/Withdraw forms with validation
- Transaction history table
- Dark/light mode support

## Next Phase (Backend Implementation)

- Set up Replit Auth integration
- Implement all API endpoints
- Database migration with `npm run db:push`
- Blockchain RPC connectivity
- Yield calculation cron job
- Transaction status updates

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Session encryption key
- `REPL_ID` - Replit application ID
- `ISSUER_URL` - OAuth issuer URL

## Development

```bash
# Install dependencies
npm install

# Push database schema
npm run db:push

# Start development server
npm run dev
```

## Testing on Testnet

1. Install MetaMask browser extension
2. Add Sepolia testnet to MetaMask
3. Get test ETH from Sepolia faucet
4. Get test USDT/USDC from testnet faucets
5. Connect wallet to DeFi Vault
6. Make test deposits and withdrawals

## User Preferences

- Professional fintech aesthetic
- Trust-building visual language
- Clear financial data presentation
- Responsive across all devices
- Dark mode support
