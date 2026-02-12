import { GoogleGenAI, Type } from "@google/genai";
import { Product } from "../types";

// Fix: Always use named parameter and process.env.API_KEY directly for initialization
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getInventoryInsights = async (products: Product[]) => {
  const prompt = `Analyze the following fashion inventory data and provide business insights. Focus on:
  1. Items that need urgent restocking.
  2. Slow-moving items that should be put on sale.
  3. Margin analysis.
  
  Inventory Data:
  ${JSON.stringify(products.map(p => ({ 
    name: p.name, 
    stock: p.stock, 
    minStock: p.minStock, 
    price: p.price, 
    cost: p.cost 
  })))}
  
  Provide exactly 3 bullet points of high-level advice. Keep it professional and concise in Portuguese.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    // Fix: Access .text property directly
    return response.text || "Não foi possível gerar insights no momento.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Erro ao conectar com a IA de análise.";
  }
};