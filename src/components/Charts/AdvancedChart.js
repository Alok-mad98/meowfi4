import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { useTrading } from "../../hooks/useTrading";

const ChartContainer = styled.div`
  background: #131722;
  border-radius: 12px;
  padding: 1rem;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
`;

const ChartToolbar = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  align-items: center;
`;

const TimeframeButton = styled.button`
  background: ${(props) => (props.active ? "#00ff88" : "#1e222d")};
  color: ${(props) => (props.active ? "#000" : "#9b9b9b")};
  border: 1px solid #2a2f3b;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s ease;

  &:hover {
    background: ${(props) => (props.active ? "#00ff88" : "#2a2f3b")};
  }
`;

const IndicatorSelect = styled.select`
  background: #1e222d;
  color: #ffffff;
  border: 1px solid #2a2f3b;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  margin-left: auto;
`;

const ChartWrapper = styled.div`
  flex: 1;
  background: #1a1d23;
  border-radius: 8px;
  border: 1px solid #2a2f3b;
  position: relative;
  overflow: hidden;
`;

const TradingViewWidget = styled.div`
  width: 100%;
  height: 100%;
  iframe {
    border: none;
  }
`;

const PriceInfo = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 1rem;
  padding: 1rem;
  background: #1a1d23;
  border-radius: 8px;
  border: 1px solid #2a2f3b;
`;

const PriceItem = styled.div`
  text-align: center;
`;

const PriceLabel = styled.div`
  color: #9b9b9b;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
`;

const PriceValue = styled.div`
  color: #ffffff;
  font-weight: 600;
  font-size: 1.1rem;
`;

const AdvancedChart = () => {
  const { selectedAsset, currentPrice, priceData } = useTrading();
  const [timeframe, setTimeframe] = useState("1H");
  const chartRef = useRef(null);

  const timeframes = ["1m", "5m", "15m", "1H", "4H", "1D", "1W"];
  const indicators = ["MACD", "RSI", "Stochastic", "Bollinger Bands", "Volume"];

  // Get symbol for TradingView
  const getTradingViewSymbol = (asset) => {
    const symbols = {
      "BTC/USD": "BINANCE:BTCUSDT",
      "ETH/USD": "BINANCE:ETHUSDT",
      "SOL/USD": "BINANCE:SOLUSDT",
      "MEOW/USD": "BINANCE:BTCUSDT", // Fallback
    };
    return symbols[asset] || "BINANCE:BTCUSDT";
  };

  // Calculate price stats
  const calculateStats = () => {
    if (!priceData.length) return { high: 0, low: 0, change: 0 };

    const prices = priceData.map((p) => p.close);
    const high = Math.max(...prices);
    const low = Math.min(...prices);
    const change = ((currentPrice - prices[0]) / prices[0]) * 100;

    return { high, low, change };
  };

  const stats = calculateStats();

  useEffect(() => {
    // In a real implementation, you would load TradingView widget here
    // For now, we'll use a simulated advanced chart
    const loadTradingView = () => {
      // This is where you would initialize TradingView Advanced Charts
      console.log("Loading TradingView chart for:", selectedAsset);
    };

    loadTradingView();
  }, [selectedAsset, timeframe]);

  return (
    <ChartContainer>
      <ChartToolbar>
        {timeframes.map((tf) => (
          <TimeframeButton
            key={tf}
            active={timeframe === tf}
            onClick={() => setTimeframe(tf)}
          >
            {tf}
          </TimeframeButton>
        ))}

        <IndicatorSelect defaultValue="">
          <option value="">Add Indicator</option>
          {indicators.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </IndicatorSelect>
      </ChartToolbar>

      <ChartWrapper ref={chartRef}>
        <TradingViewWidget>
          {/* TradingView Widget Placeholder */}
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #1a1d23 0%, #2a2f3b 100%)",
              color: "#9b9b9b",
              fontSize: "1.2rem",
              textAlign: "center",
              padding: "2rem",
            }}
          >
            <div>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📈</div>
              <div>Advanced Trading Chart</div>
              <div style={{ fontSize: "1rem", marginTop: "0.5rem" }}>
                {selectedAsset} • {timeframe} • Real-time Data
              </div>
              <div
                style={{
                  fontSize: "2rem",
                  fontWeight: "bold",
                  color: "#00ff88",
                  marginTop: "1rem",
                }}
              >
                ${currentPrice.toLocaleString()}
              </div>
            </div>
          </div>
        </TradingViewWidget>
      </ChartWrapper>

      <PriceInfo>
        <PriceItem>
          <PriceLabel>24h High</PriceLabel>
          <PriceValue>${stats.high.toLocaleString()}</PriceValue>
        </PriceItem>
        <PriceItem>
          <PriceLabel>24h Low</PriceLabel>
          <PriceValue>${stats.low.toLocaleString()}</PriceValue>
        </PriceItem>
        <PriceItem>
          <PriceLabel>24h Change</PriceLabel>
          <PriceValue
            style={{ color: stats.change >= 0 ? "#00ff88" : "#ff4444" }}
          >
            {stats.change >= 0 ? "+" : ""}
            {stats.change.toFixed(2)}%
          </PriceValue>
        </PriceItem>
        <PriceItem>
          <PriceLabel>Volume</PriceLabel>
          <PriceValue>
            {priceData
              .reduce((sum, data) => sum + data.volume, 0)
              .toLocaleString()}
          </PriceValue>
        </PriceItem>
      </PriceInfo>
    </ChartContainer>
  );
};

export default AdvancedChart;
