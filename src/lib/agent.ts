import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const tools: FunctionDeclaration[] = [
  {
    name: "search_meli_ar",
    description: "Searches Mercado Libre Argentina for a product and returns active listings and average price in ARS.",
    parameters: {
      type: Type.OBJECT,
      properties: { productName: { type: Type.STRING } },
      required: ["productName"]
    }
  },
  {
    name: "search_global_price",
    description: "Searches global markets for a product and returns average price in USD.",
    parameters: {
      type: Type.OBJECT,
      properties: { productName: { type: Type.STRING } },
      required: ["productName"]
    }
  },
  {
    name: "get_search_volume",
    description: "Gets search volume trend and score for a product.",
    parameters: {
      type: Type.OBJECT,
      properties: { productName: { type: Type.STRING } },
      required: ["productName"]
    }
  },
  {
    name: "calculate_gap_index",
    description: "Calculates the supply gap index (1-10) based on market data.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        productName: { type: Type.STRING },
        activeListings: { type: Type.NUMBER },
        avgPriceARS: { type: Type.NUMBER },
        avgPriceUSD: { type: Type.NUMBER },
        trend: { type: Type.STRING },
        score: { type: Type.NUMBER }
      },
      required: ["productName", "activeListings", "avgPriceARS", "avgPriceUSD", "trend", "score"]
    }
  }
];

export async function runAgent(productName: string, onStep: (step: string) => void, onComplete: (result: any, summary: string) => void) {
  try {
    const chat = ai.chats.create({
      model: "gemini-3.1-pro-preview",
      config: {
        systemInstruction: "You are an AI agent that investigates supply gaps in Argentina. Use the provided tools to gather data and calculate a gap index. Always call the tools to get real data. First search MELI AR, then global price, then search volume, then calculate the gap index. Finally, summarize the findings.",
        tools: [{ functionDeclarations: tools }]
      }
    });

    onStep("Starting investigation for " + productName);
    
    let response = await chat.sendMessage({ message: `Investigate the product: ${productName}` });
    let finalGapData = null;
    
    while (response.functionCalls && response.functionCalls.length > 0) {
      const call = response.functionCalls[0];
      onStep(`Calling tool: ${call.name}...`);
      
      let toolResult = {};
      try {
        const res = await fetch(`/api/tools/${call.name}`, { 
          method: "POST", 
          headers: { "Content-Type": "application/json" }, 
          body: JSON.stringify(call.args) 
        });
        toolResult = await res.json();
        
        if (call.name === "calculate_gap_index") {
          finalGapData = toolResult;
        }
      } catch (e) {
        console.error("Tool execution failed", e);
        toolResult = { error: "Failed to execute tool" };
      }
      
      onStep(`Received data from ${call.name}`);
      
      // Send the tool result back to the model
      response = await chat.sendMessage({
        message: `Result of ${call.name}: ${JSON.stringify(toolResult)}`
      });
    }
    
    onStep("Investigation complete.");
    onComplete(finalGapData, response.text || "");
  } catch (error) {
    console.error("Agent error:", error);
    onStep("Error during investigation.");
  }
}
