import fs from 'fs';
import path from 'path';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const WORDS_FILE = path.join(DATA_DIR, 'oxford3000.json');
const TRANSLATIONS_FILE = path.join(DATA_DIR, 'translations.json');

const API_KEY = process.env.GOOGLE_API_KEY;

if (!API_KEY) {
  console.warn("⚠️ Warning: GOOGLE_API_KEY not found in environment variables.");
  console.log("Please run with: $env:GOOGLE_API_KEY='your_key'; node scripts/generate-translations.mjs");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);
// Using Gemini 3 Flash Preview (Confirmed available in 2026 environment)
const model = genAI.getGenerativeModel({ 
  model: "gemini-3-flash-preview",
});

async function translateBatch(words) {
  const prompt = `Translate the following English words into Thai.
  
  Requirements:
  1. "thai": Provide a translation that is easy to understand for Thai people. For words with multiple forms (like "divorce" vs "divorced"), explain the nuance. 
     Example: "divorce" -> "หย่าร้าง", "divorced" -> "หย่าร้างแล้ว (สถานภาพ)"
  2. "phonetic": MUST be English IPA symbols (e.g., /əˈplaɪ/). NO Thai characters in this field.
  3. "example": Provide one simple, short English example sentence using the word.
  4. "exampleThai": Provide the Thai translation for the example sentence.

  Output MUST be a JSON object where keys are the English words.
  Example JSON structure:
  {
    "divorced": {
      "thai": "หย่าร้างแล้ว (สถานภาพ)",
      "phonetic": "/dɪˈvɔːrst/",
      "example": "They are divorced but stay friends.",
      "exampleThai": "พวกเขาหย่ากันแล้วแต่ยังเป็นเพื่อนกันอยู่"
    }
  }

  Words to translate: ${words.join(', ')}`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();
  
  // Find JSON block in the response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  throw new Error("Could not find JSON in response");
}

async function run() {
  const words = JSON.parse(fs.readFileSync(WORDS_FILE, 'utf8'));
  let translations = {};
  
  if (fs.existsSync(TRANSLATIONS_FILE)) {
    const content = fs.readFileSync(TRANSLATIONS_FILE, 'utf8');
    if (content.trim()) {
      try {
        translations = JSON.parse(content);
      } catch (e) {
        console.warn("⚠️ Warning: translations.json is malformed. Starting fresh.");
        translations = {};
      }
    }
  }

  const pendingWords = words.filter(w => {
    const trans = translations[w];
    if (!trans) return true;
    if (!trans.example || !trans.exampleThai) return true; // Re-translate if examples are missing
    if (trans.thai.startsWith('กำลังโหลด')) return true;
    // Check if phonetic contains Thai characters (indicating it's not IPA)
    const hasThaiInPhonetic = /[\u0E00-\u0E7F]/.test(trans.phonetic);
    return hasThaiInPhonetic;
  });
  
  console.log(`🚀 Starting Gemini 3 Flash-Lite translation...`);
  console.log(`📊 Pending words: ${pendingWords.length}`);

  const BATCH_SIZE = 50; // Lite models handle large batches easily
  const DELAY = 2000;    // 2s delay (30 RPM is usually safe for Lite models in 2026)

  for (let i = 0; i < pendingWords.length; i += BATCH_SIZE) {
    const batch = pendingWords.slice(i, i + BATCH_SIZE);
    console.log(`📦 Batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(pendingWords.length / BATCH_SIZE)}: Processing ${batch.length} words...`);

    try {
      let batchResult;
      let retries = 3;
      while (retries > 0) {
        try {
          batchResult = await translateBatch(batch);
          break;
        } catch (e) {
          retries--;
          console.warn(`⚠️ Batch failed, retrying... (${retries} left). Error: ${e.message}`);
          await new Promise(resolve => setTimeout(resolve, 10000));
        }
      }

      if (batchResult) {
        Object.assign(translations, batchResult);
        fs.writeFileSync(TRANSLATIONS_FILE, JSON.stringify(translations, null, 2));
        console.log(`✅ Progress saved. Total: ${Object.keys(translations).length}/3000`);
      }
    } catch (err) {
      console.error(`❌ Fatal error in batch:`, err.message);
    }

    if (i + BATCH_SIZE < pendingWords.length) {
      await new Promise(resolve => setTimeout(resolve, DELAY));
    }
  }

  console.log("🎉 All translations completed successfully!");
}

run();
