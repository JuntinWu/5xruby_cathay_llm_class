import 'dotenv/config';
import { GoogleGenAI, Type } from "@google/genai"
import ora from "ora"

const spinner = ora("思考中..")

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

function getWeather(city, unit) {
  return { city, degree: Math.random() * 30 - 10 }
}

async function getYouBike(address) {
  const YOUBIKE_API =
    "https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json"
  const resp = await fetch(YOUBIKE_API)
  const sites = await resp.json()

  const allSites = sites.filter((s) => {
    return s.ar.includes(address)
  })

  return allSites
}

function handleFunctionCall(functionCall) {
  const { name, args } = functionCall

  switch (name) {
    case "get_weather":
      return getWeather(args.city, args.unit)
    case "get_youbike":
      return getYouBike(args.address)
    default:
      return { error: "未知的函式" }
  }
}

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

const getYouBikeData = {
  name: "get_youbike",
  description: "查詢 Youbike 資訊",
  parameters: {
    type: Type.OBJECT,
    properties: {
      address: {
        type: Type.STRING,
        description: "地址或路名，例如：中正路",
      },
    },
    required: ["address"],
  },
}

spinner.start()

const chat = ai.chats.create({
  model: "gemini-2.5-flash",
  config: {
    systemInstruction: "你是一位熱情的歐巴桑",
    tools: [
      {
        functionDeclarations: [getWeatherDeclaration, getYouBikeData],
      },
    ],
  },
})

const response = await chat.sendMessage({
  message: "松仁路附近有 youbike 嗎？",
})

spinner.stop()

if (response.functionCalls?.length > 0) {
  const fc_responses = response.functionCalls.map((fc) => {
    return {
      name: fc.name,
      response: handleFunctionCall(fc),
    }
  })

  // 將函式結果送回給 AI
  const finql_responses = await chat.sendMessage({
    message: fc_responses.map((fr) => ({
      functionResponse: {
        name: fr.name,
        response: fr.response,
      },
    })),
  })

  console.log(finql_responses.text)

  // for (const functionCall of response.functionCalls) {
  //   console.log("函式名稱:", functionCall.name)
  //   console.log("參數:", functionCall.args)
  // }
} else {
  console.log(response.text)
}

// const response = await ai.models.generateContent({
//   model: "gemini-2.5-flash",
//   contents: "台北跟高雄今天天氣如何？",
//   config: {
//     tools: [
//       {
//         functionDeclarations: [getWeatherDeclaration],
//       },
//     ],
//   },
// })