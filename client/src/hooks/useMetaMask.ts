import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider } from 'ethers';

export interface MetaMaskState {
  address: string | null;
  chainId: string | null;
  isConnected: boolean;
  isInstalled: boolean;
}

export function useMetaMask() {
  const [state, setState] = useState<MetaMaskState>({
    address: null,
    chainId: null,
    isConnected: false,
    isInstalled: false,
  });

  useEffect(() => {
    const checkMetaMask = () => {
      if (typeof window.ethereum !== 'undefined') {
        setState(prev => ({ ...prev, isInstalled: true }));
      }
    };

    checkMetaMask();
  }, []);

  const connect = useCallback(async (onWalletCreated?: (address: string) => void) => {
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask is not installed');
    }

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const network = await provider.getNetwork();
      const address = accounts[0];

      setState({
        address,
        chainId: network.chainId.toString(),
        isConnected: true,
        isInstalled: true,
      });

      // Callback to register wallet with backend
      if (onWalletCreated) {
        onWalletCreated(address);
      }

      return address;
    } catch (error) {
      console.error('Error connecting to MetaMask:', error);
      throw error;
    }
  }, []);

  const disconnect = useCallback(() => {
    setState({
      address: null,
      chainId: null,
      isConnected: false,
      isInstalled: state.isInstalled,
    });
  }, [state.isInstalled]);

  const switchNetwork = useCallback(async (chainId: string) => {
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask is not installed');
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId }],
      });
    } catch (error: any) {
      if (error.code === 4902) {
        throw new Error('Network not added to MetaMask');
      }
      throw error;
    }
  }, []);

  return {
    ...state,
    connect,
    disconnect,
    switchNetwork,
  };
}
