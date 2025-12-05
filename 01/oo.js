import 'dotenv/config'; 
import { OpenAI } from "openai";

console.log("API Key:", process.env.OPENAI_API_KEY ? "已讀取" : "❌ 未讀取到");

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: "你是誰" }],
    temperature: 0.7,
});

console.log(response.choices[0].message.content);   