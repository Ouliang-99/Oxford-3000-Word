import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

async function list() {
  try {
    // There isn't a direct listModels in the common JS SDK easily exposed without a specific client
    // But we can try to hit a known model to see if it works, 
    // or use a more manual approach if needed.
    // Actually, let's try gemini-1.5-flash-8b (it's the cheapest real-world model)
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-8b" });
    const result = await model.generateContent("test");
    console.log("gemini-1.5-flash-8b is available");
  } catch (e) {
    console.error("gemini-1.5-flash-8b failed:", e.message);
  }
}
list();
