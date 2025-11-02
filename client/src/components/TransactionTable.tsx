import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, ArrowUpRight, ArrowDownRight, TrendingUp } from "lucide-react";
import { formatTokenAmount, truncateAddress } from "@/lib/web3Utils";
import type { Transaction } from "@shared/schema";
import { format } from "date-fns";

interface TransactionTableProps {
  transactions: Transaction[];
  isLoading?: boolean;
}

export function TransactionTable({ transactions, isLoading }: TransactionTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg font-medium mb-2">No transactions yet</p>
        <p className="text-sm">Your transaction history will appear here</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="font-semibold">Date & Time</TableHead>
            <TableHead className="font-semibold">Type</TableHead>
            <TableHead className="font-semibold">Token</TableHead>
            <TableHead className="font-semibold text-right">Amount</TableHead>
            <TableHead className="font-semibold">Status</TableHead>
            <TableHead className="font-semibold">Tx Hash</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((tx) => (
            <TableRow key={tx.id} className="hover-elevate" data-testid={`transaction-row-${tx.id}`}>
              <TableCell className="font-medium">
                {tx.createdAt ? format(new Date(tx.createdAt), 'MMM dd, yyyy HH:mm') : '-'}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {tx.type === 'deposit' && <ArrowDownRight className="h-4 w-4 text-success" />}
                  {tx.type === 'withdraw' && <ArrowUpRight className="h-4 w-4 text-destructive" />}
                  {tx.type === 'yield' && <TrendingUp className="h-4 w-4 text-primary" />}
                  <span className="capitalize">{tx.type}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{tx.token}</Badge>
              </TableCell>
              <TableCell className="text-right font-mono">
                ${formatTokenAmount(tx.amount, 2)}
              </TableCell>
              <TableCell>
                <Badge
                  variant={
                    tx.status === 'completed' ? 'default' :
                    tx.status === 'pending' ? 'outline' :
                    'destructive'
                  }
                  className={
                    tx.status === 'completed' ? 'bg-success hover:bg-success' :
                    tx.status === 'pending' ? 'bg-warning hover:bg-warning' : ''
                  }
                >
                  {tx.status}
                </Badge>
              </TableCell>
              <TableCell>
                {tx.txHash ? (
                  <Button variant="ghost" size="sm" className="gap-2 h-8" asChild>
                    <a
                      href={`https://sepolia.etherscan.io/tx/${tx.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`link-tx-${tx.id}`}
                    >
                      <span className="font-mono text-xs">{truncateAddress(tx.txHash, 6, 4)}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                ) : (
                  <span className="text-muted-foreground text-sm">Pending...</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
