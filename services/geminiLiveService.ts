
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { decode, encode, decodeAudioData } from './audioUtils';
import { Lesson, Proficiency } from '../types';

export interface LiveCallbacks {
  onTranscription: (role: 'user' | 'model', text: string) => void;
  onTurnComplete: () => void;
  onOpen: () => void;
  onClose: () => void;
  onError: (error: any) => void;
}

export class GeminiLiveManager {
  private ai: GoogleGenAI;
  private sessionPromise: Promise<any> | null = null;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private nextStartTime = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private stream: MediaStream | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private isCleaningUp = false;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  }

  async connect(language: string, proficiency: Proficiency, lesson: Lesson, callbacks: LiveCallbacks) {
    this.isCleaningUp = false;
    this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const systemInstruction = `
      You are Kenny, an expert ${language} language tutor and roleplay partner.
      
      SESSION PARAMETERS:
      - Language: ${language}
      - User Proficiency: ${proficiency}
      - Lesson Objective: ${lesson.objective}
      - Grammar Focus: ${lesson.grammarFocus}
      - Scenario: ${lesson.prompt}
      
      STRICT RULES:
      1. ONLY speak in ${language}. Never use English.
      2. Match your complexity to the ${proficiency} level. 
         - A1/A2: Short sentences, high-frequency vocabulary, clear articulation.
         - B1/B2: Natural speed, varied vocabulary, idiomatic expressions.
      3. Focus on the "${lesson.grammarFocus}". If the user makes a major mistake related to this focus, gently correct them in ${language} after their turn.
      4. Stay in character! You are the person described in the scenario.
      5. Keep the conversation moving. If the user stops, ask an open-ended question related to the objective.
    `;

    // Voice mapping logic
    let voiceName = 'Zephyr';
    if (language === 'Spanish') voiceName = 'Kore';
    else if (language === 'German') voiceName = 'Zephyr';
    else if (language === 'Bulgarian') voiceName = 'Puck'; // Using Puck for a distinct but clear Eastern tone

    this.sessionPromise = this.ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks: {
        onopen: () => {
          this.setupMicrophone();
          callbacks.onOpen();
        },
        onmessage: async (message: LiveServerMessage) => {
          if (message.serverContent?.outputTranscription) {
            callbacks.onTranscription('model', message.serverContent.outputTranscription.text);
          } else if (message.serverContent?.inputTranscription) {
            callbacks.onTranscription('user', message.serverContent.inputTranscription.text);
          }

          if (message.serverContent?.turnComplete) {
            callbacks.onTurnComplete();
          }

          const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64Audio && this.outputAudioContext && this.outputAudioContext.state !== 'closed') {
            this.handleAudioOutput(base64Audio);
          }

          if (message.serverContent?.interrupted) {
            this.stopAllAudio();
          }
        },
        onerror: (e) => {
          console.error('Gemini Live Error:', e);
          callbacks.onError(e);
        },
        onclose: () => {
          callbacks.onClose();
          this.cleanup();
        },
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName } },
        },
        systemInstruction,
        outputAudioTranscription: {},
        inputAudioTranscription: {},
      },
    });

    return this.sessionPromise;
  }

  private setupMicrophone() {
    if (!this.inputAudioContext || !this.stream) return;

    const source = this.inputAudioContext.createMediaStreamSource(this.stream);
    this.scriptProcessor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);

    this.scriptProcessor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmBlob = this.createBlob(inputData);
      
      this.sessionPromise?.then((session) => {
        if (!this.isCleaningUp) {
          session.sendRealtimeInput({ media: pcmBlob });
        }
      });
    };

    source.connect(this.scriptProcessor);
    this.scriptProcessor.connect(this.inputAudioContext.destination);
  }

  private async handleAudioOutput(base64: string) {
    if (!this.outputAudioContext || this.outputAudioContext.state === 'closed') return;

    try {
      this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);
      const audioBuffer = await decodeAudioData(
        decode(base64),
        this.outputAudioContext,
        24000,
        1
      );

      const source = this.outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.outputAudioContext.destination);
      
      source.onended = () => {
        this.sources.delete(source);
      };

      source.start(this.nextStartTime);
      this.nextStartTime += audioBuffer.duration;
      this.sources.add(source);
    } catch (e) {
      console.warn('Failed to handle audio output:', e);
    }
  }

  private createBlob(data: Float32Array): Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  }

  private stopAllAudio() {
    this.sources.forEach(source => {
      try { source.stop(); } catch (e) {}
    });
    this.sources.clear();
    this.nextStartTime = 0;
  }

  private cleanup() {
    if (this.isCleaningUp) return;
    this.isCleaningUp = true;

    this.stopAllAudio();
    
    if (this.scriptProcessor) {
      try { this.scriptProcessor.disconnect(); } catch (e) {}
      this.scriptProcessor = null;
    }
    
    if (this.stream) {
      this.stream.getTracks().forEach(t => {
        try { t.stop(); } catch (e) {}
      });
      this.stream = null;
    }
    
    if (this.inputAudioContext) {
      if (this.inputAudioContext.state !== 'closed') {
        this.inputAudioContext.close().catch(() => { /* ignore */ });
      }
      this.inputAudioContext = null;
    }
    
    if (this.outputAudioContext) {
      if (this.outputAudioContext.state !== 'closed') {
        this.outputAudioContext.close().catch(() => { /* ignore */ });
      }
      this.outputAudioContext = null;
    }
  }

  disconnect() {
    this.sessionPromise?.then(session => {
      try { session.close(); } catch (e) {}
    });
    this.cleanup();
  }
}
