// import { externalCall } from "./utils/externalCall.js";
const express = require('express');
const {externalCall} = require("./utils/externalCall")
const path = require('path');
const {getFirstRepresentativePoints} = require("./functions/first")
const app = express();
const PORT = 3000;

// ✅ THIS LINE IS MANDATORY
app.use(express.static(path.join(__dirname, 'public')));


app.get("/getpoints",async (req,res)=>{
  try {
    let ndata = await callme()
    console.log({ndata})
    if(ndata && ndata != {}){
      // let data = {time:ndata.closeTime, high: ndata.high}
      let data = [{time:ndata.openTime, high: ndata.high},{time:ndata.closeTime, high: ndata.high}]
      return res.status(200).json(data)
    }
    return res.sendStatus(400)
  } catch (error) {
    return res.status(500).send("something went wrong")
  }
})

app.get('/getVerticalLinePoint', async (req, res) => {
  try {
    // 👉 WRITE YOUR LOGIC HERE

    // Example: fetch latest candle from Binance testnet
  

    // Binance kline structure
   let ndata = await callme()
    console.log({ndata})
    if(ndata && ndata != {}){
      let data = {time:ndata.closeTime, high: ndata.high}
      // let data = [{time:ndata.openTime, high: ndata.high},{time:ndata.closeTime, high: ndata.high}]
      // return res.status(200).json(data)
        return res.json({
      price: data.high,
    });
    }
return res.sendStatus(400)
    // Send only what frontend needs
    // res.json({
    //   price: highPrice,
    // });

  } catch (error) {
    console.error('Error in /getVerticalLinePoint:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


async function callme(){
    const allData = await externalCall.get("https://testnet.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=5m&limit=100");
    return await getFirstRepresentativePoints(allData)
}


