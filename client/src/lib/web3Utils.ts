export function truncateAddress(address: string, startChars = 6, endChars = 4): string {
  if (!address) return '';
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
}

export function formatTokenAmount(amount: string | number, decimals = 2): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '0.00';
  
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function calculateYield(principal: number, apy: number, days: number): number {
  const dailyRate = apy / 365 / 100;
  return principal * dailyRate * days;
}

export const NETWORKS: Record<string, { name: string; chainId: string; rpcUrl: string }> = {
  sepolia: {
    name: 'Sepolia Testnet',
    chainId: '0xaa36a7',
    rpcUrl: 'https://sepolia.infura.io/v3/',
  },
  mumbai: {
    name: 'Polygon Mumbai',
    chainId: '0x13881',
    rpcUrl: 'https://rpc-mumbai.maticvigil.com/',
  },
};

export const TOKENS = {
  USDT: {
    symbol: 'USDT',
    name: 'Tether USD',
    decimals: 6,
  },
  USDC: {
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
  },
  DAI: {
    symbol: 'DAI',
    name: 'Dai Stablecoin',
    decimals: 18,
  },
};
