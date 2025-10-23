import React, { useState } from "react";
import styled, { createGlobalStyle } from "styled-components";
import TradingInterface from "./components/TradingInterface/TradingInterface";
import ProfileSection from "./components/Profile/ProfileSection";
import WalletConnect from "./components/Wallet/WalletConnect";
import { TradingProvider } from "./hooks/useTrading";
import { WalletProvider } from "./hooks/useWallet";

const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #0a0b0d;
    color: #ffffff;
    overflow-x: hidden;
  }

  #root {
    min-height: 100vh;
  }
`;

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0b0d 0%, #1a1d23 100%);
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: rgba(16, 18, 22, 0.95);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid #2a2f3b;
  position: sticky;
  top: 0;
  z-index: 1000;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.5rem;
  font-weight: 700;
  color: #00ff88;

  &::before {
    content: "🐱";
    font-size: 2rem;
  }
`;

const Nav = styled.nav`
  display: flex;
  gap: 2rem;
  align-items: center;
`;

const NavButton = styled.button`
  background: ${(props) => (props.active ? "#00ff88" : "transparent")};
  color: ${(props) => (props.active ? "#0a0b0d" : "#ffffff")};
  border: 1px solid ${(props) => (props.active ? "#00ff88" : "#2a2f3b")};
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${(props) => (props.active ? "#00ff88" : "#2a2f3b")};
    transform: translateY(-1px);
  }
`;

function App() {
  const [activeTab, setActiveTab] = useState("trading");

  return (
    <WalletProvider>
      <TradingProvider>
        <GlobalStyle />
        <AppContainer>
          <Header>
            <Logo>Meowfi</Logo>
            <Nav>
              <NavButton
                active={activeTab === "trading"}
                onClick={() => setActiveTab("trading")}
              >
                Trading
              </NavButton>
              <NavButton
                active={activeTab === "profile"}
                onClick={() => setActiveTab("profile")}
              >
                Profile
              </NavButton>
            </Nav>
            <WalletConnect />
          </Header>

          {activeTab === "trading" && <TradingInterface />}
          {activeTab === "profile" && <ProfileSection />}
        </AppContainer>
      </TradingProvider>
    </WalletProvider>
  );
}

export default App;
