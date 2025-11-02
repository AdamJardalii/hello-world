import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, AlertCircle, Copy, Check } from "lucide-react";
import { useMetaMask } from "@/hooks/useMetaMask";
import { truncateAddress } from "@/lib/web3Utils";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export function MetaMaskButton() {
  const { address, isConnected, isInstalled, connect, disconnect } = useMetaMask();
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const registerWalletMutation = useMutation({
    mutationFn: async (walletAddress: string) => {
      return await apiRequest("POST", "/api/wallet", {
        address: walletAddress,
        network: "sepolia",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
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
      console.error("Failed to register wallet:", error);
    },
  });

  const handleConnect = async () => {
    try {
      await connect((walletAddress) => {
        registerWalletMutation.mutate(walletAddress);
      });
      toast({
        title: "Wallet Connected",
        description: "MetaMask connected successfully",
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: error instanceof Error ? error.message : "Failed to connect MetaMask",
        variant: "destructive",
      });
    }
  };

  const handleCopy = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied",
        description: "Address copied to clipboard",
      });
    }
  };

  if (!isInstalled) {
    return (
      <Button
        variant="outline"
        className="gap-2"
        asChild
        data-testid="button-install-metamask"
      >
        <a href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer">
          <AlertCircle className="h-4 w-4" />
          Install MetaMask
        </a>
      </Button>
    );
  }

  if (!isConnected) {
    return (
      <Button
        onClick={handleConnect}
        className="gap-2"
        data-testid="button-connect-wallet"
      >
        <Wallet className="h-4 w-4" />
        Connect Wallet
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Badge
        variant="outline"
        className="gap-2 px-3 py-1.5 font-mono text-xs"
        data-testid="badge-wallet-address"
      >
        <div className="h-2 w-2 rounded-full bg-success" />
        {truncateAddress(address || '')}
      </Badge>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleCopy}
        data-testid="button-copy-address"
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </Button>
    </div>
  );
}
