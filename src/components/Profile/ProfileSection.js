import React, { useState } from "react";
import styled from "styled-components";
import { useTrading } from "../../hooks/useTrading";
import { useWallet } from "../../hooks/useWallet";

const ProfileContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 1rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: #131722;
  border: 1px solid #2a2f3b;
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: ${(props) =>
    props.positive ? "#00ff88" : props.negative ? "#ff4444" : "#ffffff"};
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  color: #9b9b9b;
  font-size: 0.875rem;
`;

const Section = styled.section`
  background: #131722;
  border: 1px solid #2a2f3b;
  border-radius: 12px;
  padding: 1.5rem;
`;

const SectionTitle = styled.h3`
  margin-bottom: 1rem;
  color: #ffffff;
  font-size: 1.25rem;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.th`
  text-align: left;
  padding: 1rem;
  border-bottom: 1px solid #2a2f3b;
  color: #9b9b9b;
  font-weight: 500;
  font-size: 0.875rem;
`;

const TableRow = styled.tr`
  &:hover {
    background: #1a1d23;
  }
`;

const TableCell = styled.td`
  padding: 1rem;
  border-bottom: 1px solid #2a2f3b;
  color: #ffffff;
  font-size: 0.875rem;
`;

const PnLBadge = styled.span`
  color: ${(props) => (props.positive ? "#00ff88" : "#ff4444")};
  font-weight: 600;
`;

const TabContainer = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  border-bottom: 1px solid #2a2f3b;
  flex-wrap: wrap;
`;

const Tab = styled.button`
  background: ${(props) => (props.active ? "#00ff88" : "transparent")};
  color: ${(props) => (props.active ? "#000" : "#9b9b9b")};
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px 8px 0 0;
  cursor: pointer;
  font-weight: 500;
  font-size: 0.875rem;
  white-space: nowrap;

  &:hover {
    background: ${(props) => (props.active ? "#00ff88" : "#2a2f3b")};
  }
`;

const EmptyState = styled.div`
  text-align: center;
  color: #9b9b9b;
  padding: 3rem;
  font-size: 1rem;
`;

const ProfileSection = () => {
  const { positions } = useTrading();
  const { balance } = useWallet();
  const [activeTab, setActiveTab] = useState("positions");

  const calculateStats = () => {
    const openPositions = positions.filter((p) => p.status === "open");
    const closedPositions = positions.filter((p) => p.status === "closed");

    const totalPnL = positions.reduce((sum, pos) => sum + pos.pnl, 0);

    const today = new Date().toDateString();
    const todayPnL = positions
      .filter((pos) => new Date(pos.timestamp).toDateString() === today)
      .reduce((sum, pos) => sum + pos.pnl, 0);

    const winningTrades = closedPositions.filter(
      (trade) => trade.pnl > 0
    ).length;
    const totalTrades = closedPositions.length;
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

    return {
      totalPnL,
      todayPnL,
      openPositions: openPositions.length,
      closedPositions: closedPositions.length,
      winRate,
      totalTrades,
    };
  };

  const stats = calculateStats();

  const formatDuration = (ms) => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <ProfileContainer>
      <StatsGrid>
        <StatCard>
          <StatValue positive={stats.totalPnL >= 0}>
            ${stats.totalPnL.toFixed(2)}
          </StatValue>
          <StatLabel>Total PnL</StatLabel>
        </StatCard>

        <StatCard>
          <StatValue positive={stats.todayPnL >= 0}>
            ${stats.todayPnL.toFixed(2)}
          </StatValue>
          <StatLabel>Today's PnL</StatLabel>
        </StatCard>

        <StatCard>
          <StatValue>{stats.winRate.toFixed(1)}%</StatValue>
          <StatLabel>Win Rate</StatLabel>
        </StatCard>

        <StatCard>
          <StatValue>${(balance + stats.totalPnL).toLocaleString()}</StatValue>
          <StatLabel>Portfolio Value</StatLabel>
        </StatCard>
      </StatsGrid>

      <TabContainer>
        <Tab
          active={activeTab === "positions"}
          onClick={() => setActiveTab("positions")}
        >
          Open Positions ({stats.openPositions})
        </Tab>
        <Tab
          active={activeTab === "history"}
          onClick={() => setActiveTab("history")}
        >
          Trade History ({stats.closedPositions})
        </Tab>
      </TabContainer>

      {activeTab === "positions" && (
        <Section>
          <SectionTitle>Open Positions</SectionTitle>
          <Table>
            <thead>
              <tr>
                <TableHeader>Asset</TableHeader>
                <TableHeader>Side</TableHeader>
                <TableHeader>Size</TableHeader>
                <TableHeader>Entry Price</TableHeader>
                <TableHeader>Leverage</TableHeader>
                <TableHeader>PnL</TableHeader>
                <TableHeader>Duration</TableHeader>
              </tr>
            </thead>
            <tbody>
              {positions
                .filter((p) => p.status === "open")
                .map((position) => (
                  <TableRow key={position.id}>
                    <TableCell>{position.asset}</TableCell>
                    <TableCell>
                      <span
                        style={{
                          color:
                            position.type === "long" ? "#00ff88" : "#ff4444",
                          fontWeight: "600",
                        }}
                      >
                        {position.type.toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell>${position.size.toLocaleString()}</TableCell>
                    <TableCell>
                      ${position.entryPrice.toLocaleString()}
                    </TableCell>
                    <TableCell>{position.leverage}x</TableCell>
                    <TableCell>
                      <PnLBadge positive={position.pnl >= 0}>
                        ${position.pnl.toFixed(2)}
                      </PnLBadge>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color:
                            position.pnlPercentage >= 0 ? "#00ff88" : "#ff4444",
                        }}
                      >
                        {position.pnlPercentage >= 0 ? "+" : ""}
                        {position.pnlPercentage.toFixed(2)}%
                      </div>
                    </TableCell>
                    <TableCell>
                      {formatDuration(Date.now() - position.timestamp)}
                    </TableCell>
                  </TableRow>
                ))}
              {positions.filter((p) => p.status === "open").length === 0 && (
                <TableRow>
                  <TableCell colSpan="7">
                    <EmptyState>No open positions</EmptyState>
                  </TableCell>
                </TableRow>
              )}
            </tbody>
          </Table>
        </Section>
      )}

      {activeTab === "history" && (
        <Section>
          <SectionTitle>Trade History</SectionTitle>
          <Table>
            <thead>
              <tr>
                <TableHeader>Date</TableHeader>
                <TableHeader>Asset</TableHeader>
                <TableHeader>Side</TableHeader>
                <TableHeader>Size</TableHeader>
                <TableHeader>Leverage</TableHeader>
                <TableHeader>PnL</TableHeader>
              </tr>
            </thead>
            <tbody>
              {positions
                .filter((p) => p.status === "closed")
                .map((position, index) => (
                  <TableRow key={position.id || index}>
                    <TableCell>{formatDate(position.timestamp)}</TableCell>
                    <TableCell>{position.asset}</TableCell>
                    <TableCell>
                      <span
                        style={{
                          color:
                            position.type === "long" ? "#00ff88" : "#ff4444",
                          fontWeight: "600",
                        }}
                      >
                        {position.type.toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell>${position.size.toLocaleString()}</TableCell>
                    <TableCell>{position.leverage}x</TableCell>
                    <TableCell>
                      <PnLBadge positive={position.pnl >= 0}>
                        ${position.pnl.toFixed(2)}
                      </PnLBadge>
                    </TableCell>
                  </TableRow>
                ))}
              {positions.filter((p) => p.status === "closed").length === 0 && (
                <TableRow>
                  <TableCell colSpan="6">
                    <EmptyState>
                      No trade history yet. Start trading to see your history
                      here.
                    </EmptyState>
                  </TableCell>
                </TableRow>
              )}
            </tbody>
          </Table>
        </Section>
      )}
    </ProfileContainer>
  );
};

export default ProfileSection;
