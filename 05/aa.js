import ai from '../utils/google_ai.js'

const result = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: "國泰世華",
})

console.log(result.embeddings[0].values)