import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowDownRight, ArrowUpRight, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatTokenAmount, calculateYield } from "@/lib/web3Utils";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Wallet } from "@shared/schema";

const transactionSchema = z.object({
  walletId: z.string().min(1, "Wallet is required"),
  token: z.enum(["USDT", "USDC", "DAI"]),
  amount: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0;
  }, "Amount must be a positive number"),
});

type TransactionInput = z.infer<typeof transactionSchema>;

interface DepositWithdrawFormProps {
  wallet: Wallet | null;
}

export function DepositWithdrawForm({ wallet }: DepositWithdrawFormProps) {
  const [activeTab, setActiveTab] = useState<"deposit" | "withdraw">("deposit");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<TransactionInput>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      walletId: wallet?.id || "",
      token: "USDT",
      amount: "",
    },
  });

  const depositMutation = useMutation({
    mutationFn: async (data: TransactionInput) => {
      return await apiRequest("POST", "/api/deposits", data);
    },
    onSuccess: () => {
      toast({
        title: "Deposit Initiated",
        description: "Your deposit is being processed",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/balances"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      form.reset({ walletId: wallet?.id || "", token: "USDT", amount: "" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Deposit Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async (data: TransactionInput) => {
      return await apiRequest("POST", "/api/withdrawals", data);
    },
    onSuccess: () => {
      toast({
        title: "Withdrawal Initiated",
        description: "Your withdrawal is being processed",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/balances"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      form.reset({ walletId: wallet?.id || "", token: "USDT", amount: "" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Withdrawal Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TransactionInput) => {
    if (!wallet) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet first",
        variant: "destructive",
      });
      return;
    }

    if (activeTab === "deposit") {
      depositMutation.mutate(data);
    } else {
      withdrawMutation.mutate(data);
    }
  };

  const amount = parseFloat(form.watch("amount") || "0");
  const estimatedYield = calculateYield(amount, 5, 30);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Funds</CardTitle>
        <CardDescription>
          Deposit stablecoins to earn yield or withdraw your funds
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "deposit" | "withdraw")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="deposit" data-testid="tab-deposit">
              <ArrowDownRight className="h-4 w-4 mr-2" />
              Deposit
            </TabsTrigger>
            <TabsTrigger value="withdraw" data-testid="tab-withdraw">
              <ArrowUpRight className="h-4 w-4 mr-2" />
              Withdraw
            </TabsTrigger>
          </TabsList>

          <TabsContent value="deposit" className="space-y-4">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="token">Token</Label>
                <Select
                  value={form.watch("token")}
                  onValueChange={(value) => form.setValue("token", value as "USDT" | "USDC" | "DAI")}
                >
                  <SelectTrigger id="token" data-testid="select-token">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USDT">USDT (Tether)</SelectItem>
                    <SelectItem value="USDC">USDC (USD Coin)</SelectItem>
                    <SelectItem value="DAI">DAI (Dai Stablecoin)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  {...form.register("amount")}
                  data-testid="input-amount"
                  className="text-2xl font-semibold"
                />
                {form.formState.errors.amount && (
                  <p className="text-xs text-destructive">{form.formState.errors.amount.message}</p>
                )}
              </div>

              <div className="p-4 rounded-lg bg-muted space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Network</span>
                  <span className="font-medium">Sepolia Testnet</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Estimated Monthly Yield (5% APY)</span>
                  <span className="font-medium text-success">
                    +${formatTokenAmount(estimatedYield, 2)}
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={!wallet || depositMutation.isPending}
                data-testid="button-deposit"
              >
                {depositMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <ArrowDownRight className="mr-2 h-4 w-4" />
                    Deposit {form.watch("token")}
                  </>
                )}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="withdraw" className="space-y-4">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="token-withdraw">Token</Label>
                <Select
                  value={form.watch("token")}
                  onValueChange={(value) => form.setValue("token", value as "USDT" | "USDC" | "DAI")}
                >
                  <SelectTrigger id="token-withdraw" data-testid="select-token-withdraw">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USDT">USDT (Tether)</SelectItem>
                    <SelectItem value="USDC">USDC (USD Coin)</SelectItem>
                    <SelectItem value="DAI">DAI (Dai Stablecoin)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount-withdraw">Amount</Label>
                <Input
                  id="amount-withdraw"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  {...form.register("amount")}
                  data-testid="input-amount-withdraw"
                  className="text-2xl font-semibold"
                />
                {form.formState.errors.amount && (
                  <p className="text-xs text-destructive">{form.formState.errors.amount.message}</p>
                )}
              </div>

              <div className="p-4 rounded-lg bg-muted space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Network</span>
                  <span className="font-medium">Sepolia Testnet</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">You will receive</span>
                  <span className="font-medium">${formatTokenAmount(amount, 2)}</span>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                variant="destructive"
                disabled={!wallet || withdrawMutation.isPending}
                data-testid="button-withdraw"
              >
                {withdrawMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <ArrowUpRight className="mr-2 h-4 w-4" />
                    Withdraw {form.watch("token")}
                  </>
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
