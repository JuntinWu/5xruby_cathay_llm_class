import 'dotenv/config';
import { GoogleGenAI } from "@google/genai"
import { input } from "@inquirer/prompts"
import ora from "ora"

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

const chat = ai.chats.create({
  model: "gemini-2.5-flash",
  config: {
    systemInstruction: "你是一位專業的助理，回答請用繁體中文",
  },
})

const spinner = ora("思考中...")
const q1 = await input({ message: "你的問題是？" })
spinner.start()
await chat.sendMessage({ message: q1 })
spinner.stop()
const q2 = await input({ message: "->" })
spinner.start()
const result = await chat.sendMessage({ message: q2 })
spinner.stop()
console.log(result.text)