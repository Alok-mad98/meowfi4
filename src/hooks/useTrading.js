import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";

const TradingContext = createContext();

export const useTrading = () => {
  const context = useContext(TradingContext);
  if (!context) {
    throw new Error("useTrading must be used within a TradingProvider");
  }
  return context;
};

const CMC_API_KEY = "36885445a0f845298487fdc47bcc8298"; // Your CoinMarketCap API key

const tradingService = {
  async getRealTimePrice(symbol) {
    try {
      const coinSymbol = this.getCoinSymbol(symbol);
      const response = await fetch(
        `https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest?symbol=${coinSymbol}&convert=USD`,
        {
          headers: {
            "X-CMC_PRO_API_KEY": CMC_API_KEY,
          },
        }
      );
      const data = await response.json();

      if (data.data[coinSymbol]) {
        return data.data[coinSymbol].quote.USD.price;
      }
    } catch (error) {
      console.error("Error fetching real-time price from CMC:", error);
    }

    return this.getFallbackPrice(symbol);
  },

  getCoinSymbol(symbol) {
    const mapping = {
      "BTC/USD": "BTC",
      "ETH/USD": "ETH",
      "SOL/USD": "SOL",
      "MEOW/USD": "DOGE",
    };
    return mapping[symbol] || "BTC";
  },

  getFallbackPrice(symbol) {
    const fallbackPrices = {
      "BTC/USD": 107910.87,
      "ETH/USD": 4039.34,
      "SOL/USD": 186.54,
      "MEOW/USD": 0.188866,
    };

    const basePrice = fallbackPrices[symbol] || 100;
    const volatility = 0.001;
    const change = (Math.random() - 0.5) * 2 * volatility * basePrice;
    return parseFloat((basePrice + change).toFixed(2));
  },

  async getPriceData(symbol, hours = 24) {
    try {
      const coinSymbol = this.getCoinSymbol(symbol);
      const response = await fetch(
        `https://pro-api.coinmarketcap.com/v2/cryptocurrency/ohlcv/latest?symbol=${coinSymbol}&convert=USD`,
        {
          headers: {
            "X-CMC_PRO_API_KEY": CMC_API_KEY,
          },
        }
      );
      const data = await response.json();

      if (data.data[coinSymbol]) {
        const ohlcv = data.data[coinSymbol][0].quote.USD;
        return [
          {
            timestamp: Date.now(),
            open: ohlcv.open,
            high: ohlcv.high,
            low: ohlcv.low,
            close: ohlcv.close,
            volume: ohlcv.volume,
          },
        ];
      }
    } catch (error) {
      console.error("Error fetching price data from CMC:", error);
    }

    return this.getSimulatedPriceData(symbol, hours);
  },

  getSimulatedPriceData(symbol, hours = 24) {
    const fallbackPrices = {
      "BTC/USD": 107910.87,
      "ETH/USD": 4039.34,
      "SOL/USD": 186.54,
      "MEOW/USD": 0.188866,
    };

    const basePrice = fallbackPrices[symbol] || 100;
    const prices = [];

    for (let i = hours; i >= 0; i--) {
      const time = Date.now() - i * 60 * 60 * 1000;
      const volatility = 0.005;

      const open = i === hours ? basePrice : prices[prices.length - 1].close;
      const change = (Math.random() - 0.5) * 2 * volatility * basePrice;
      const close = open + change;
      const high =
        Math.max(open, close) + Math.random() * volatility * basePrice;
      const low =
        Math.min(open, close) - Math.random() * volatility * basePrice;
      const volume = Math.random() * 1000000 + 500000;

      prices.push({
        timestamp: time,
        open: parseFloat(open.toFixed(2)),
        high: parseFloat(high.toFixed(2)),
        low: parseFloat(low.toFixed(2)),
        close: parseFloat(close.toFixed(2)),
        volume: parseFloat(volume.toFixed(2)),
      });
    }

    return prices;
  },

  getOrderBook(symbol) {
    const fallbackPrices = {
      "BTC/USD": 107910.87,
      "ETH/USD": 4039.34,
      "SOL/USD": 186.54,
      "MEOW/USD": 0.188866,
    };

    const basePrice = fallbackPrices[symbol] || 100;
    const spread = basePrice * 0.0002;

    const bids = Array.from({ length: 5 }, (_, i) => ({
      price: parseFloat(
        (basePrice - spread - i * basePrice * 0.0001).toFixed(2)
      ),
      size: parseFloat((Math.random() * 1.5 + 0.3).toFixed(4)),
    }));

    const asks = Array.from({ length: 5 }, (_, i) => ({
      price: parseFloat(
        (basePrice + spread + i * basePrice * 0.0001).toFixed(2)
      ),
      size: parseFloat((Math.random() * 1.5 + 0.3).toFixed(4)),
    }));

    return { bids, asks };
  },

  getFundingRate(symbol) {
    return (Math.random() - 0.5) * 0.0003;
  },
};

export const TradingProvider = ({ children }) => {
  const [selectedAsset, setSelectedAsset] = useState("BTC/USD");
  const [leverage, setLeverage] = useState(10);
  const [positionType, setPositionType] = useState("long");
  const [positions, setPositions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(107910.87);
  const [priceData, setPriceData] = useState([]);
  const [orderBook, setOrderBook] = useState(null);
  const [fundingRate, setFundingRate] = useState(0.001);
  const [isLoading, setIsLoading] = useState(true);
  const chartRef = useRef(null);

  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        const [priceData, orderBookData, funding, realTimePrice] =
          await Promise.all([
            tradingService.getPriceData(selectedAsset),
            tradingService.getOrderBook(selectedAsset),
            tradingService.getFundingRate(selectedAsset),
            tradingService.getRealTimePrice(selectedAsset),
          ]);

        setPriceData(priceData);
        setOrderBook(orderBookData);
        setFundingRate(funding);
        setCurrentPrice(realTimePrice);
      } catch (error) {
        console.error("Error loading initial data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();

    const priceInterval = setInterval(async () => {
      try {
        const newPrice = await tradingService.getRealTimePrice(selectedAsset);
        setCurrentPrice(newPrice);

        setPriceData((prev) => {
          if (!prev.length) return prev;
          const updated = [...prev];
          const last = updated[updated.length - 1];
          updated[updated.length - 1] = {
            ...last,
            close: newPrice,
            high: Math.max(last.high, newPrice),
            low: Math.min(last.low, newPrice),
          };
          return updated;
        });
      } catch (error) {
        console.error("Error updating price:", error);
      }
    }, 2000);

    const orderBookInterval = setInterval(() => {
      setOrderBook(tradingService.getOrderBook(selectedAsset));
    }, 5000);

    return () => {
      clearInterval(priceInterval);
      clearInterval(orderBookInterval);
    };
  }, [selectedAsset]);

  const openPosition = (position) => {
    const newPosition = {
      id: Date.now().toString(),
      asset: position.asset,
      size: position.size,
      leverage: position.leverage,
      type: position.type,
      entryPrice: currentPrice,
      currentPrice: currentPrice,
      takeProfit: position.takeProfit,
      stopLoss: position.stopLoss,
      pnl: 0,
      pnlPercentage: 0,
      timestamp: Date.now(),
      status: "open",
    };

    setPositions((prev) => {
      const updatedPositions = [...prev, newPosition];
      if (chartRef.current) {
        chartRef.current.chart().createOrderLine({
          price: currentPrice,
          text: `${position.type.toUpperCase()} ${
            position.size
          } @ ${currentPrice}`,
          color: position.type === "long" ? "green" : "red",
          lineStyle: 2,
          lineWidth: 2,
        });
      }
      return updatedPositions;
    });
  };

  const closePosition = (positionId) => {
    setPositions((prev) => {
      const positionToClose = prev.find((p) => p.id === positionId);
      const updatedPositions = prev
        .filter((p) => p.id !== positionId)
        .map((p) => ({
          ...p,
          status: p.id === positionId ? "closed" : p.status,
        }));
      if (chartRef.current && positionToClose) {
        chartRef.current.chart().removeAllLines();
        updatedPositions.forEach((pos) => {
          if (pos.status === "open") {
            chartRef.current.chart().createOrderLine({
              price: pos.entryPrice,
              text: `${pos.type.toUpperCase()} ${pos.size} @ ${pos.entryPrice}`,
              color: pos.type === "long" ? "green" : "red",
              lineStyle: 2,
              lineWidth: 2,
            });
          }
        });
      }
      return updatedPositions;
    });
  };

  useEffect(() => {
    setPositions((prev) =>
      prev.map((position) => {
        if (position.status !== "open") return position;

        const priceDiff = currentPrice - position.entryPrice;
        const pnl =
          position.type === "long"
            ? priceDiff * position.size
            : -priceDiff * position.size;
        const margin =
          (position.size * position.entryPrice) / position.leverage;
        const pnlPercentage = (pnl / margin) * 100;

        return {
          ...position,
          currentPrice,
          pnl,
          pnlPercentage,
        };
      })
    );
  }, [currentPrice]);

  const value = {
    selectedAsset,
    setSelectedAsset,
    leverage,
    setLeverage,
    positionType,
    setPositionType,
    positions,
    orders,
    currentPrice,
    priceData,
    orderBook,
    fundingRate,
    openPosition,
    closePosition,
    availableBalance: 10000,
    chartRef,
  };

  return (
    <TradingContext.Provider value={value}>{children}</TradingContext.Provider>
  );
};
