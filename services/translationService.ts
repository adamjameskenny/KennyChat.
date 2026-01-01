
import { GoogleGenAI, Type } from "@google/genai";

interface TranslationResult {
  translation: string;
  transliteration?: string;
}

const cache: Record<string, TranslationResult> = {};

export async function translateWord(
  word: string, 
  sourceLanguage: string, 
  targetLanguage: string = "English"
): Promise<TranslationResult> {
  const cacheKey = `${word.toLowerCase()}-${sourceLanguage}-${targetLanguage}`;
  if (cache[cacheKey]) return cache[cacheKey];

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const isBulgarian = sourceLanguage.toLowerCase().includes('bulgarian');
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Translate the following ${sourceLanguage} word or short phrase to ${targetLanguage}. 
                 ${isBulgarian ? 'Also provide a Romanized transliteration (pinyin-style/Latin script).' : ''}
                 Word: "${word}"`,
      config: {
        temperature: 0.1,
        responseMimeType: isBulgarian ? "application/json" : "text/plain",
        responseSchema: isBulgarian ? {
          type: Type.OBJECT,
          properties: {
            translation: { type: Type.STRING },
            transliteration: { type: Type.STRING }
          },
          required: ["translation", "transliteration"]
        } : undefined
      }
    });

    let result: TranslationResult;
    if (isBulgarian) {
      try {
        result = JSON.parse(response.text || '{}');
      } catch (e) {
        result = { translation: response.text?.trim() || "Parse error" };
      }
    } else {
      result = { translation: response.text?.trim() || "Translation error" };
    }
    
    cache[cacheKey] = result;
    return result;
  } catch (error) {
    console.error("Translation error:", error);
    return { translation: "Error" };
  }
}
