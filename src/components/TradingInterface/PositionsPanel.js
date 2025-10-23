import React from "react";
import styled from "styled-components";
import { useTrading } from "../../hooks/useTrading";

const PositionsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const PositionCard = styled.div`
  background: #1a1d23;
  border: 1px solid #2a2f3b;
  border-radius: 8px;
  padding: 1rem;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr auto;
  gap: 1rem;
  align-items: center;
`;

const PositionInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const AssetName = styled.div`
  font-weight: 600;
  color: #ffffff;
`;

const PositionType = styled.div`
  font-size: 0.875rem;
  color: ${(props) => (props.type === "long" ? "#00ff88" : "#ff4444")};
  font-weight: 500;
`;

const PnL = styled.div`
  color: ${(props) => (props.positive ? "#00ff88" : "#ff4444")};
  font-weight: 600;
`;

const CloseButton = styled.button`
  background: #ff4444;
  color: #ffffff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;

  &:hover {
    background: #ff6666;
  }
`;

const NoPositions = styled.div`
  text-align: center;
  color: #9b9b9b;
  padding: 2rem;
  background: #1a1d23;
  border-radius: 8px;
  border: 1px solid #2a2f3b;
`;

const PositionsPanel = () => {
  const { positions, closePosition } = useTrading();

  if (positions.length === 0) {
    return (
      <PositionsContainer>
        <h4>Positions</h4>
        <NoPositions>No open positions</NoPositions>
      </PositionsContainer>
    );
  }

  return (
    <PositionsContainer>
      <h4>Open Positions ({positions.length})</h4>

      {positions.map((position) => (
        <PositionCard key={position.id}>
          <PositionInfo>
            <AssetName>{position.asset}</AssetName>
            <PositionType type={position.type}>
              {position.type.toUpperCase()} • {position.leverage}x
            </PositionType>
          </PositionInfo>

          <PositionInfo>
            <div style={{ fontSize: "0.875rem", color: "#9b9b9b" }}>
              Size: ${position.size.toLocaleString()}
            </div>
            <div style={{ fontSize: "0.875rem", color: "#9b9b9b" }}>
              Entry: ${position.entryPrice.toLocaleString()}
            </div>
          </PositionInfo>

          <PositionInfo>
            <PnL positive={position.pnl >= 0}>${position.pnl.toFixed(2)}</PnL>
            <div
              style={{
                fontSize: "0.875rem",
                color: position.pnlPercentage >= 0 ? "#00ff88" : "#ff4444",
              }}
            >
              {position.pnlPercentage >= 0 ? "+" : ""}
              {position.pnlPercentage.toFixed(2)}%
            </div>
          </PositionInfo>

          <CloseButton onClick={() => closePosition(position.id)}>
            Close
          </CloseButton>
        </PositionCard>
      ))}
    </PositionsContainer>
  );
};

export default PositionsPanel;
