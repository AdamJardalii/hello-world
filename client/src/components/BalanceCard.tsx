import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ArrowDownRight, RefreshCw, TrendingUp } from "lucide-react";
import { formatTokenAmount } from "@/lib/web3Utils";
import type { Balance } from "@shared/schema";

interface BalanceCardProps {
  balances: Balance[];
  isLoading?: boolean;
  onRefresh?: () => void;
}

export function BalanceCard({ balances, isLoading, onRefresh }: BalanceCardProps) {
  const totalBalance = balances.reduce((sum, b) => sum + parseFloat(b.amount || '0'), 0);
  const totalYield = balances.reduce((sum, b) => sum + parseFloat(b.yieldEarned || '0'), 0);

  return (
    <Card className="col-span-full">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-lg font-medium">Total Balance</CardTitle>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <TrendingUp className="h-3 w-3" />
            5.00% APY
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            disabled={isLoading}
            data-testid="button-refresh-balance"
            className="h-8 w-8"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Available Balance</p>
            <p className="text-4xl font-bold" data-testid="text-total-balance">
              ${formatTokenAmount(totalBalance, 2)}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {balances.length === 0 ? (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                No balances yet. Make your first deposit to get started.
              </div>
            ) : (
              balances.map((balance) => (
                <div
                  key={balance.id}
                  className="p-4 rounded-lg border bg-card"
                  data-testid={`balance-card-${balance.token}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{balance.token}</span>
                    <Badge variant="secondary" className="text-xs">
                      {balance.token === 'USDT' ? 'Tether' : balance.token === 'USDC' ? 'USD Coin' : 'Dai'}
                    </Badge>
                  </div>
                  <p className="text-2xl font-bold">
                    ${formatTokenAmount(balance.amount, 2)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Yield: ${formatTokenAmount(balance.yieldEarned, 2)}
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Yield Earned</p>
              <p className="text-xl font-semibold text-success" data-testid="text-total-yield">
                +${formatTokenAmount(totalYield, 2)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Annual Percentage Yield</p>
              <p className="text-xl font-semibold text-primary">5.00%</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
