import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { MetaMaskButton } from "@/components/MetaMaskButton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BalanceCard } from "@/components/BalanceCard";
import { MetricCard } from "@/components/MetricCard";
import { TransactionTable } from "@/components/TransactionTable";
import { DepositWithdrawForm } from "@/components/DepositWithdrawForm";
import { YieldChart } from "@/components/YieldChart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  LayoutDashboard,
  ArrowDownRight,
  ArrowUpRight,
  History,
  Settings,
  LogOut,
  TrendingUp,
  Wallet as WalletIcon,
  DollarSign,
} from "lucide-react";
import { formatTokenAmount } from "@/lib/web3Utils";
import type { Wallet, Balance, Transaction } from "@shared/schema";

const menuItems = [
  { title: "Dashboard", icon: LayoutDashboard, path: "/" },
  { title: "Deposit", icon: ArrowDownRight, path: "#deposit" },
  { title: "Withdraw", icon: ArrowUpRight, path: "#withdraw" },
  { title: "History", icon: History, path: "#history" },
];

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const { data: wallet, refetch: refetchWallet } = useQuery<Wallet>({
    queryKey: ["/api/wallet"],
    enabled: !!user,
  });

  const { data: balances = [], isLoading: balancesLoading, refetch: refetchBalances } = useQuery<Balance[]>({
    queryKey: ["/api/balances"],
    enabled: !!user,
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [user, authLoading, toast]);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const totalBalance = balances.reduce((sum, b) => sum + parseFloat(b.amount || '0'), 0);
  const totalYield = balances.reduce((sum, b) => sum + parseFloat(b.yieldEarned || '0'), 0);
  const completedTransactions = transactions.filter(t => t.status === 'completed').length;

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarHeader className="p-6">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold">DeFi Vault</span>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild>
                        <a href={item.path} data-testid={`nav-${item.title.toLowerCase()}`}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="p-4 border-t">
            <div className="flex items-center gap-3 mb-4">
              <Avatar>
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback>
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user?.email}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full gap-2"
              asChild
              data-testid="button-logout"
            >
              <a href="/api/logout">
                <LogOut className="h-4 w-4" />
                Sign Out
              </a>
            </Button>
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <div className="flex items-center gap-4">
              <MetaMaskButton />
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Header */}
              <div>
                <h1 className="text-4xl font-bold mb-2" data-testid="heading-dashboard">
                  Dashboard
                </h1>
                <p className="text-muted-foreground">
                  Manage your stablecoin savings and track your yields
                </p>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                  title="Total Balance"
                  value={`$${formatTokenAmount(totalBalance, 2)}`}
                  icon={DollarSign}
                />
                <MetricCard
                  title="Total Yield"
                  value={`$${formatTokenAmount(totalYield, 2)}`}
                  change="+12.5% this month"
                  changeType="positive"
                  icon={TrendingUp}
                />
                <MetricCard
                  title="Active Wallet"
                  value={wallet ? "Connected" : "Not Connected"}
                  icon={WalletIcon}
                />
                <MetricCard
                  title="Transactions"
                  value={completedTransactions.toString()}
                  icon={History}
                />
              </div>

              {/* Balance Card */}
              <BalanceCard
                balances={balances}
                isLoading={balancesLoading}
                onRefresh={() => refetchBalances()}
              />

              {/* Yield Chart */}
              <YieldChart />

              {/* Deposit/Withdraw Form and Wallet Info */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <DepositWithdrawForm wallet={wallet || null} />
                </div>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Wallet Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {wallet ? (
                      <>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Address</p>
                          <p className="font-mono text-sm break-all" data-testid="text-wallet-address">
                            {wallet.address}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Network</p>
                          <p className="text-sm capitalize">{wallet.network}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Status</p>
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-success" />
                            <span className="text-sm">Active</span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8">
                        <WalletIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-sm text-muted-foreground mb-4">
                          Connect your MetaMask wallet to get started
                        </p>
                        <MetaMaskButton />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Transaction History */}
              <Card id="history">
                <CardHeader>
                  <CardTitle className="text-lg">Transaction History</CardTitle>
                </CardHeader>
                <CardContent>
                  <TransactionTable
                    transactions={transactions}
                    isLoading={transactionsLoading}
                  />
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
