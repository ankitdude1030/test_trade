function parseCandle([
  openTime,
  open,
  high,
  low,
  close,
  volume,
  closeTime,
  quoteVolume,
  tradeCount,
  takerBuyBaseVolume,
  takerBuyQuoteVolume,
  ignore,
]) {

  const openNum = Number(open);
  const closeNum = Number(close);

  return {
    openTime,
    open: openNum,
    high: Number(high),
    low: Number(low),
    close: closeNum,
    volume: Number(volume),
    closeTime,
    quoteVolume: Number(quoteVolume),
    tradeCount,
    takerBuyBaseVolume: Number(takerBuyBaseVolume),
    takerBuyQuoteVolume: Number(takerBuyQuoteVolume),
    ignore,
    // 🔴 true if bearish candle
    isRed: Number(close) < Number(open),
  };
}


async function getFirstRepresentativePoints(data){
    try {
        // Check if data has the expected structure from your API response
        const candleData = data.data || data; // Handle both direct array and API response object
        console.log("candleData.length is here - ", candleData.length);
        
        if (candleData.length > 0) {
            const openTimeOfFirstObj = parseCandle(candleData[50]);
            console.log(JSON.stringify(openTimeOfFirstObj, null, 2));
            return openTimeOfFirstObj
        } else {
            console.log("No candle data available");
            return {}
        }

    } catch (error) {
        console.log("error - getFirstRepresentativePoints", error);
    }
}
module.exports = {getFirstRepresentativePoints}