
import { GoogleGenAI, Modality } from "@google/genai";
import { decode, decodeAudioData } from "./audioUtils";

export async function playGeminiTTS(text: string, language: string): Promise<void> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  
  // Select appropriate voice based on language
  let voiceName = 'Zephyr';
  const langLower = language.toLowerCase();
  
  if (langLower.includes('spanish')) voiceName = 'Kore';
  else if (langLower.includes('german')) voiceName = 'Zephyr';
  else if (langLower.includes('bulgarian')) voiceName = 'Puck';

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: { parts: [{ text: `Say this clearly in ${language}: ${text}` }] },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    let base64Audio = '';
    // Iterating through parts is more robust than assuming index 0
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData?.data) {
          base64Audio = part.inlineData.data;
          break;
        }
      }
    }

    if (!base64Audio) {
      console.warn("Gemini TTS response candidates/parts did not contain inlineData. Response:", response);
      throw new Error("No audio data received from Gemini API");
    }

    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const audioBuffer = await decodeAudioData(
      decode(base64Audio),
      audioCtx,
      24000,
      1
    );

    const source = audioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioCtx.destination);
    source.start();
  } catch (error) {
    console.error("TTS Error:", error);
    // Fallback to browser TTS if Gemini fails
    const ut = new SpeechSynthesisUtterance(text);
    if (langLower.includes('spanish')) ut.lang = 'es-ES';
    else if (langLower.includes('german')) ut.lang = 'de-DE';
    else if (langLower.includes('bulgarian')) ut.lang = 'bg-BG';
    window.speechSynthesis.speak(ut);
  }
}
