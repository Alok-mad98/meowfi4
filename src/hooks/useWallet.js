import React, { createContext, useContext, useState, useEffect } from "react";
import { ethers } from "ethers";
import WalletConnectProvider from "@walletconnect/web3-provider";

const WalletContext = createContext();

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
};

export const WalletProvider = ({ children }) => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [address, setAddress] = useState(null);
  const [balance, setBalance] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [connectedWallet, setConnectedWallet] = useState("");

  const connect = async (walletId) => {
    try {
      let prov;
      if (walletId === "metamask") {
        if (typeof window.ethereum !== "undefined") {
          prov = new ethers.BrowserProvider(window.ethereum);
          await prov.send("eth_requestAccounts", []);
          const sign = await prov.getSigner();
          setProvider(prov);
          setSigner(sign);
          setAddress(await sign.getAddress());
          window.ethereum.on("accountsChanged", async (accounts) => {
            if (accounts.length > 0) {
              setAddress(accounts[0]);
            } else {
              disconnect();
            }
          });
        } else {
          throw new Error("MetaMask not installed");
        }
      } else if (walletId === "walletconnect") {
        const wcProvider = new WalletConnectProvider({
          rpc: {
            1: `https://mainnet.infura.io/v3/${
              process.env.INFURA_ID || "f6a77e5aca3349a0b315ab39eb44f1a0"
            }`,
          },
        });
        await wcProvider.enable();
        prov = new ethers.BrowserProvider(wcProvider);
        const sign = await prov.getSigner();
        setProvider(prov);
        setSigner(sign);
        setAddress(await sign.getAddress());
        wcProvider.on("accountsChanged", async (accounts) => {
          if (accounts.length > 0) {
            setAddress(accounts[0]);
          } else {
            disconnect();
          }
        });
      } else {
        throw new Error("Wallet not supported");
      }
      setConnectedWallet(walletId);
      setIsConnected(true);
      localStorage.setItem(
        "walletConnection",
        JSON.stringify({
          walletId,
          address: await signer.getAddress(),
          connected: true,
        })
      );
    } catch (error) {
      console.error("Connection error:", error);
    }
  };

  const disconnect = async () => {
    if (provider) {
      if (window.ethereum && window.ethereum.isMetaMask) {
        await window.ethereum.request({ method: "wallet_revokePermissions" });
      } else if (provider instanceof WalletConnectProvider) {
        await provider.disconnect();
      }
      setProvider(null);
      setSigner(null);
      setAddress(null);
      setBalance(0);
      setIsConnected(false);
      setConnectedWallet("");
      localStorage.removeItem("walletConnection");
    }
  };

  useEffect(() => {
    const savedConnection = localStorage.getItem("walletConnection");
    if (savedConnection) {
      const { walletId, address: savedAddress } = JSON.parse(savedConnection);
      setAddress(savedAddress);
      setConnectedWallet(walletId);
      setIsConnected(true);
    }
  }, []);

  useEffect(() => {
    if (isConnected && signer) {
      const fetchBalance = async () => {
        const balance = await signer.getBalance();
        setBalance(ethers.formatEther(balance));
      };
      fetchBalance();
      const interval = setInterval(fetchBalance, 30000);
      return () => clearInterval(interval);
    }
  }, [isConnected, signer]);

  const value = {
    address,
    balance,
    isConnected,
    connectedWallet,
    connect,
    disconnect,
  };

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
};
