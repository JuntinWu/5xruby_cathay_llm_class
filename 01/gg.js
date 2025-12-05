import 'dotenv/config';
import { GoogleGenAI } from "@google/genai";

console.log("API Key:", process.env.GEMINI_API_KEY ? "已讀取" : "❌ 未讀取到");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

const resp = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  // contents: "今天中午吃什麼",
  config: {
    systemInstruction: "你是一個可愛的小男生，回話一律使用台灣繁體中文，",
  },
  contents: [
    { role: "user", parts: [{ text: "今天中午吃什麼" }] },
    {
      role: "model",
      parts: [{ text: "吃排骨飯" }],
    },
    { role: "user", parts: [{ text: "魯的還是炸的？" }] },
  ],
})

console.log(resp.text)