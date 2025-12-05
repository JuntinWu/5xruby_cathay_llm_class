import 'dotenv/config';
import ora from 'ora';
import { GoogleGenAI, Type } from "@google/genai"

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})


const getWeatherDeclaration = {
  name: "get_weather",
  description: "查詢指定城市的天氣資訊",
  parameters: {
    type: Type.OBJECT,
    properties: {
      city: {
        type: Type.STRING,
        description: "城市名稱，例如：台北、⾼雄、東京",
      },
      unit: {
        type: Type.STRING,
        enum: ["celsius", "fahrenheit"],
        description: "溫度單位",
      },
    },
    required: ["city"],
  },
}

const spinner = ora('思考中...').start();
const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: "台北今天天氣如何？",
  config: {
    tools: [
      {
        functionDeclarations: [getWeatherDeclaration],
      },
    ],
  },
})
spinner.stop();

if (response.functionCalls?.length > 0) {
  for (const functionCall of response.functionCalls) {
    console.log("函式名稱:", functionCall.name)
    console.log("參數:", functionCall.args)
  }
} else {
    console.log(response.text)
}