import React, { useState } from "react";
import styled from "styled-components";
import { useTrading } from "../../hooks/useTrading";

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const AssetSelector = styled.select`
  background: #1e222d;
  color: #ffffff;
  border: 1px solid #2a2f3b;
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  color: #9b9b9b;
  font-size: 0.875rem;
  font-weight: 500;
`;

const Input = styled.input`
  background: #1e222d;
  color: #ffffff;
  border: 1px solid #2a2f3b;
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: #00ff88;
  }
`;

const LeverageSlider = styled.input`
  width: 100%;
  margin: 0.5rem 0;
`;

const LeverageValue = styled.div`
  text-align: center;
  color: ${(props) => (props.leverage > 10 ? "#ff4444" : "#00ff88")};
  font-weight: bold;
  font-size: 1.1rem;
`;

const ButtonGroup = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin-top: 1rem;
`;

const LongButton = styled.button`
  background: ${(props) =>
    props.active ? "#00ff88" : "rgba(0, 255, 136, 0.1)"};
  color: ${(props) => (props.active ? "#000" : "#00ff88")};
  border: 1px solid #00ff88;
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.2s ease;

  &:hover {
    background: #00ff88;
    color: #000;
  }
`;

const ShortButton = styled.button`
  background: ${(props) =>
    props.active ? "#ff4444" : "rgba(255, 68, 68, 0.1)"};
  color: ${(props) => (props.active ? "#000" : "#ff4444")};
  border: 1px solid #ff4444;
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.2s ease;

  &:hover {
    background: #ff4444;
    color: #000;
  }
`;

const MarketInfo = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #2a2f3b;

  &:last-child {
    border-bottom: none;
  }
`;

const InfoLabel = styled.span`
  color: #9b9b9b;
`;

const InfoValue = styled.span`
  color: #ffffff;
  font-weight: 500;
`;

const TradePanel = () => {
  const {
    selectedAsset,
    setSelectedAsset,
    leverage,
    setLeverage,
    positionType,
    setPositionType,
    openPosition,
    currentPrice,
    fundingRate,
    availableBalance,
  } = useTrading();

  const [size, setSize] = useState("");
  const [tp, setTp] = useState("");
  const [sl, setSl] = useState("");

  const assets = [
    { symbol: "BTC/USD", name: "Bitcoin" },
    { symbol: "ETH/USD", name: "Ethereum" },
    { symbol: "SOL/USD", name: "Solana" },
    { symbol: "MEOW/USD", name: "Meowfi" },
  ];

  const handleOpenPosition = () => {
    if (!size) return;

    openPosition({
      asset: selectedAsset,
      size: parseFloat(size),
      leverage: parseInt(leverage),
      type: positionType,
      takeProfit: tp ? parseFloat(tp) : null,
      stopLoss: sl ? parseFloat(sl) : null,
    });

    setSize("");
    setTp("");
    setSl("");
  };

  const estimatedLiq = currentPrice * (1 - 0.9 / leverage);
  const marginRequired = size ? (size * currentPrice) / leverage : 0;

  return (
    <Panel>
      <h3>Trade</h3>

      <InputGroup>
        <Label>Asset</Label>
        <AssetSelector
          value={selectedAsset}
          onChange={(e) => setSelectedAsset(e.target.value)}
        >
          {assets.map((asset) => (
            <option key={asset.symbol} value={asset.symbol}>
              {asset.name} ({asset.symbol})
            </option>
          ))}
        </AssetSelector>
      </InputGroup>

      <InputGroup>
        <Label>Position Size (USD)</Label>
        <Input
          type="number"
          value={size}
          onChange={(e) => setSize(e.target.value)}
          placeholder="0.00"
        />
      </InputGroup>

      <InputGroup>
        <Label>Leverage: {leverage}x</Label>
        <LeverageSlider
          type="range"
          min="1"
          max="50"
          value={leverage}
          onChange={(e) => setLeverage(e.target.value)}
        />
        <LeverageValue leverage={leverage}>{leverage}x</LeverageValue>
      </InputGroup>

      <ButtonGroup>
        <LongButton
          active={positionType === "long"}
          onClick={() => setPositionType("long")}
        >
          LONG
        </LongButton>
        <ShortButton
          active={positionType === "short"}
          onClick={() => setPositionType("short")}
        >
          SHORT
        </ShortButton>
      </ButtonGroup>

      <InputGroup>
        <Label>Take Profit</Label>
        <Input
          type="number"
          value={tp}
          onChange={(e) => setTp(e.target.value)}
          placeholder="Auto"
        />
      </InputGroup>

      <InputGroup>
        <Label>Stop Loss</Label>
        <Input
          type="number"
          value={sl}
          onChange={(e) => setSl(e.target.value)}
          placeholder="Auto"
        />
      </InputGroup>

      <div>
        <MarketInfo>
          <InfoLabel>Available</InfoLabel>
          <InfoValue>${availableBalance.toFixed(2)}</InfoValue>
        </MarketInfo>
        <MarketInfo>
          <InfoLabel>Margin Required</InfoLabel>
          <InfoValue>${marginRequired.toFixed(2)}</InfoValue>
        </MarketInfo>
        <MarketInfo>
          <InfoLabel>Est. Liquidation</InfoLabel>
          <InfoValue>${estimatedLiq.toFixed(2)}</InfoValue>
        </MarketInfo>
        <MarketInfo>
          <InfoLabel>Funding Rate</InfoLabel>
          <InfoValue
            style={{ color: fundingRate >= 0 ? "#00ff88" : "#ff4444" }}
          >
            {fundingRate > 0 ? "+" : ""}
            {(fundingRate * 100).toFixed(4)}%
          </InfoValue>
        </MarketInfo>
      </div>

      <LongButton onClick={handleOpenPosition}>
        {positionType === "long" ? "LONG" : "SHORT"} {selectedAsset}
      </LongButton>
    </Panel>
  );
};

export default TradePanel;
