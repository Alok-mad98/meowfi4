import React from "react";
import styled from "styled-components";
import { useTrading } from "../../hooks/useTrading";

const OrderBookContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  height: 100%;
`;

const OrderRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 0.15rem 0.5rem;
  font-size: 0.7rem;
  border-radius: 3px;
`;

const BidRow = styled(OrderRow)`
  background: linear-gradient(
    90deg,
    rgba(0, 255, 136, ${(props) => props.intensity || 0.1}) 0%,
    transparent 100%
  );
  color: #00ff88;
`;

const AskRow = styled(OrderRow)`
  background: linear-gradient(
    90deg,
    rgba(255, 68, 68, ${(props) => props.intensity || 0.1}) 0%,
    transparent 100%
  );
  color: #ff4444;
  flex-direction: row-reverse;
`;

const Price = styled.span`
  font-weight: 600;
  font-size: 0.65rem;
`;

const Size = styled.span`
  color: #9b9b9b;
  font-size: 0.65rem;
`;

const Spread = styled.div`
  text-align: center;
  padding: 0.3rem 0;
  border-top: 1px solid #2a2f3b;
  border-bottom: 1px solid #2a2f3b;
  margin: 0.2rem 0;
  color: #9b9b9b;
  font-size: 0.65rem;
  background: #1a1d23;
`;

const LoadingText = styled.div`
  text-align: center;
  color: #9b9b9b;
  padding: 1rem;
  font-size: 0.75rem;
`;

const OrderBookHeader = styled.h4`
  margin-bottom: 0.5rem;
  color: #ffffff;
  font-size: 0.8rem;
  text-align: center;
  padding: 0.5rem;
  background: #1a1d23;
  border-radius: 6px;
`;

const OrderBook = () => {
  const { orderBook, currentPrice } = useTrading();

  if (!orderBook) {
    return (
      <OrderBookContainer>
        <OrderBookHeader>Order Book</OrderBookHeader>
        <LoadingText>Loading order book...</LoadingText>
      </OrderBookContainer>
    );
  }

  const spread = orderBook.asks[0]?.price - orderBook.bids[0]?.price;
  const spreadPercentage = (spread / currentPrice) * 100;

  const maxBidSize = Math.max(...orderBook.bids.map((bid) => bid.size));
  const maxAskSize = Math.max(...orderBook.asks.map((ask) => ask.size));

  return (
    <OrderBookContainer>
      <OrderBookHeader>Order Book</OrderBookHeader>

      {orderBook.asks
        .slice(0, 3)
        .reverse()
        .map((ask, index) => (
          <AskRow key={index} intensity={(ask.size / maxAskSize) * 0.3}>
            <Size>{ask.size.toFixed(3)}</Size>
            <Price>${ask.price.toLocaleString()}</Price>
          </AskRow>
        ))}

      <Spread>
        Spread: ${spread.toFixed(2)} ({spreadPercentage.toFixed(3)}%)
      </Spread>

      {orderBook.bids.slice(0, 3).map((bid, index) => (
        <BidRow key={index} intensity={(bid.size / maxBidSize) * 0.3}>
          <Price>${bid.price.toLocaleString()}</Price>
          <Size>{bid.size.toFixed(3)}</Size>
        </BidRow>
      ))}
    </OrderBookContainer>
  );
};

export default OrderBook;
