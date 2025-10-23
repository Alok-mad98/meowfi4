import React from "react";
import styled from "styled-components";
import AdvancedChart from "../Charts/AdvancedChart";
import TradePanel from "./TradePanel";
import OrderBook from "./OrderBook";
import PositionsPanel from "./PositionsPanel";

const TradingGrid = styled.div`
  display: grid;
  grid-template-columns: 70fr 30fr;
  grid-template-rows: auto auto;
  grid-template-areas:
    "chart sidebar"
    "positions positions";
  gap: 1rem;
  height: calc(100vh - 80px);
  padding: 1rem;
`;

const ChartSection = styled.section`
  grid-area: chart;
  background: #131722;
  border-radius: 12px;
  border: 1px solid #2a2f3b;
  overflow: hidden;
  height: 100%;
`;

const Sidebar = styled.div`
  grid-area: sidebar;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
`;

const TradeSection = styled.section`
  background: #131722;
  border-radius: 12px;
  border: 1px solid #2a2f3b;
  padding: 1rem;
  flex: 1;
  overflow-y: auto;
`;

const OrderBookSection = styled.section`
  background: #131722;
  border-radius: 12px;
  border: 1px solid #2a2f3b;
  padding: 1rem;
  height: 200px;
  overflow-y: auto;
`;

const PositionsSection = styled.section`
  grid-area: positions;
  background: #131722;
  border-radius: 12px;
  border: 1px solid #2a2f3b;
  padding: 1rem;
  max-height: 200px;
  overflow-y: auto;
`;

const TradingInterface = () => {
  return (
    <TradingGrid>
      <ChartSection>
        <AdvancedChart />
      </ChartSection>

      <Sidebar>
        <TradeSection>
          <TradePanel />
        </TradeSection>

        <OrderBookSection>
          <OrderBook />
        </OrderBookSection>
      </Sidebar>

      <PositionsSection>
        <PositionsPanel />
      </PositionsSection>
    </TradingGrid>
  );
};

export default TradingInterface;
