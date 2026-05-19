import { GoogleGenerativeAI } from '@google/generative-ai';

async function run() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent("hello");
    console.log("Success:", result.response.text());
  } catch (e) {
    console.error("API Error:", e.message);
  }
}

run();
