import 'dotenv/config';
import { GoogleGenAI } from "@google/genai"

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

const chatHistory = []

async function chat(message) {
  chatHistory.push({
    role: "user",
    parts: [{ text: message }],
  })

  const resp = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: "回答一律使用台灣繁體中文",
    },
    contents: chatHistory,
  })

  chatHistory.push({
    role: "model",
    parts: [{ text: resp.text }],
  })

  console.log(resp.text)
  console.log(chatHistory)
}

chat("我是阿龍")
chat("我是誰？")