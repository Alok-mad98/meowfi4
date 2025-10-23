import React from "react";
import styled from "styled-components";
import { useWallet } from "../../hooks/useWallet";

const ConnectButton = styled.button`
  background: linear-gradient(135deg, #00ff88 0%, #00ccff 100%);
  color: #0a0b0d;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 255, 136, 0.3);
  }
`;

const WalletInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  background: #1a1d23;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  border: 1px solid #2a2f3b;
`;

const Address = styled.div`
  font-family: "Courier New", monospace;
  font-size: 0.875rem;
  color: #00ff88;
`;

const Balance = styled.div`
  font-weight: 600;
  color: #ffffff;
`;

const WalletConnect = () => {
  const { address, balance, isConnected, connect, disconnect } = useWallet();

  if (isConnected) {
    return (
      <WalletInfo>
        <Balance>${balance.toLocaleString()}</Balance>
        <Address>{address}</Address>
        <ConnectButton onClick={disconnect}>Disconnect</ConnectButton>
      </WalletInfo>
    );
  }

  return <ConnectButton onClick={connect}>Connect Wallet</ConnectButton>;
};

export default WalletConnect;
