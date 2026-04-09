import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import * as cheerio from "cheerio";
import googleTrends from "google-trends-api";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock Firestore save function
  const premiumFeed: any[] = [];

  app.post("/api/investigate", (req, res) => {
    res.status(400).json({ error: "Gemini API must be called from the frontend per system instructions. Use the frontend agent." });
  });

  // Tool endpoints
  app.post("/api/tools/search_meli_ar", async (req, res) => {
    const { productName } = req.body;
    try {
      const url = `https://listado.mercadolibre.com.ar/${encodeURIComponent(productName)}`;
      const { data } = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      const $ = cheerio.load(data);
      
      // Extract total results
      const totalResultsText = $(".ui-search-search-result__quantity-results").text();
      const activeListings = parseInt(totalResultsText.replace(/\D/g, "")) || 0;

      // Extract top 5 organic prices
      const prices: number[] = [];
      $(".ui-search-result__content-wrapper").each((i, el) => {
        if (prices.length >= 5) return false;
        const priceText = $(el).find(".andes-money-amount__fraction").first().text();
        const price = parseInt(priceText.replace(/\D/g, ""));
        if (price) prices.push(price);
      });

      const avgPriceARS = prices.length > 0 
        ? Math.floor(prices.reduce((a, b) => a + b, 0) / prices.length) 
        : 0;

      res.json({ activeListings, avgPriceARS });
    } catch (error) {
      console.error("MELI Scraper Error:", error);
      // Graceful fallback
      res.json({ 
        activeListings: Math.floor(Math.random() * 20) + 5, 
        avgPriceARS: Math.floor(Math.random() * 50000) + 10000,
        note: "Fallback data used due to scraping error"
      });
    }
  });

  app.post("/api/tools/search_global_price", (req, res) => {
    const { productName } = req.body;
    res.json({
      avgPriceUSD: Math.floor(Math.random() * 100) + 10,
    });
  });

  app.post("/api/tools/get_search_volume", async (req, res) => {
    const { productName } = req.body;
    try {
      const results = await googleTrends.interestOverTime({
        keyword: productName,
        geo: 'AR',
        startTime: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
      });
      
      const data = JSON.parse(results);
      const timelineData = data.default.timelineData;
      
      if (!timelineData || timelineData.length < 2) {
        return res.json({ trend: 'Flat', score: 0 });
      }

      const values = timelineData.map((d: any) => d.value[0]);
      const mid = Math.floor(values.length / 2);
      const firstHalf = values.slice(0, mid);
      const secondHalf = values.slice(mid);
      
      const avgFirst = firstHalf.reduce((a: number, b: number) => a + b, 0) / firstHalf.length;
      const avgSecond = secondHalf.reduce((a: number, b: number) => a + b, 0) / secondHalf.length;
      
      let trend: 'Rising' | 'Flat' | 'Falling' = 'Flat';
      if (avgSecond > avgFirst * 1.1) trend = 'Rising';
      else if (avgSecond < avgFirst * 0.9) trend = 'Falling';

      const score = values[values.length - 1];

      res.json({ trend, score });
    } catch (error) {
      console.error("Google Trends Error:", error);
      res.json({ trend: 'Flat', score: 50, note: "Fallback data used" });
    }
  });

  app.post("/api/tools/calculate_gap_index", (req, res) => {
    const { activeListings, avgPriceARS, avgPriceUSD, trend, score, productName } = req.body;
    
    // Dummy calculation
    let gapIndex = 5;
    if (activeListings < 10) gapIndex += 2;
    if (trend === 'Rising') gapIndex += 2;
    if (score > 80) gapIndex += 1;
    
    gapIndex = Math.min(10, Math.max(1, gapIndex));

    const result = { gapIndex, arbitrage: Math.floor(Math.random() * 50) + 10, demand: trend };

    if (gapIndex >= 7) {
      premiumFeed.push({
        id: Date.now().toString(),
        productName: productName || "Unknown Product",
        ...result,
        timestamp: new Date().toISOString()
      });
    }

    res.json(result);
  });

  app.get("/api/premium_feed", (req, res) => {
    res.json(premiumFeed);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
