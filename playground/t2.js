import ai from "../utils/google_ai.js"

async function expandQuery(query) {
    const { text } = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents:
    `根據這個問題，⽣成 3 個不同⾓度的搜尋查詢，每⾏⼀個，不要編號：
    \n\n${query}`,
    config: { temperature: 0.5 },
    });
    return text.split("\n").filter((q) => q.trim());
}
// 測試
console.log(await expandQuery("信貸利率優惠"));
// → [ '信⽤卡年費收取標準與⾦額', '信⽤卡年費減免條件', '信⽤卡年費補繳方式' ]