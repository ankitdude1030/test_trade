// import { externalCall } from "./utils/externalCall.js";
const express = require('express');
const {externalCall} = require("./utils/externalCall")
const path = require('path');
const {getFirstRepresentativePoints} = require("./functions/first")
const app = express();
const PORT = 3000;

// ✅ THIS LINE IS MANDATORY
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


async function callme(){
    const allData = await externalCall.get("https://testnet.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1m&limit=100");
    await getFirstRepresentativePoints(allData)
}
callme()
// const data = await externalCall.get("https://dummyjson.com/users");

// console.log(data);

