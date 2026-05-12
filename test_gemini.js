import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI("AIzaSyBC7wR9GL9ow7z0incAmOMto8-wNLRptgk");

async function run() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent("hello");
    console.log("Success with gemini-pro:", result.response.text());
  } catch (e) {
    console.error("API Error gemini-pro:", e.message);
  }
}

run();
