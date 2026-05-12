import { GoogleGenerativeAI } from '@google/generative-ai';

async function run() {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyBC7wR9GL9ow7z0incAmOMto8-wNLRptgk`);
    const data = await response.json();
    console.log(data.models.map(m => m.name).filter(n => n.includes("gemini")));
  } catch (e) {
    console.error("Fetch Error:", e.message);
  }
}

run();
