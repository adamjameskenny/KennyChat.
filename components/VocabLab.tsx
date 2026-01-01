
import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Language, Proficiency } from '../types';
import { playGeminiTTS } from '../services/ttsService';

interface VocabLabProps {
  language: Language;
  proficiency: Proficiency;
}

interface QuizQuestion {
  word: string;
  pronunciation: string;
  transliteration?: string;
  options: string[];
  correctIndex: number;
  partOfSpeech: string;
  exampleSentence: string;
  exampleTransliteration?: string;
  exampleTranslation: string;
  translation: string;
}

interface GlossaryItem {
  word: string;
  pronunciation: string;
  transliteration?: string;
  translation: string;
  context: string;
  contextTransliteration?: string;
}

const CATEGORIES = [
  { id: 'daily', name: 'Daily Life', icon: 'fa-house-user', color: 'text-lucky-blue' },
  { id: 'work', name: 'Work & Tech', icon: 'fa-briefcase', color: 'text-lucky-gold' },
  { id: 'nature', name: 'Nature & Science', icon: 'fa-leaf', color: 'text-lucky-green' },
  { id: 'abstract', name: 'Emotions & Ideas', icon: 'fa-brain', color: 'text-lucky-coral' },
];

const VocabLab: React.FC<VocabLabProps> = ({ language, proficiency }) => {
  const [mode, setMode] = useState<'quiz' | 'vault'>('quiz');
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [glossary, setGlossary] = useState<GlossaryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [audioLoading, setAudioLoading] = useState<string | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [type, setType] = useState<'noun' | 'verb' | 'mixed'>('mixed');
  const [category, setCategory] = useState(CATEGORIES[0].id);

  const handlePlayAudio = async (text: string, id: string) => {
    if (audioLoading) return;
    setAudioLoading(id);
    try {
      await playGeminiTTS(text, language);
    } finally {
      setAudioLoading(null);
    }
  };

  const fetchQuestion = async () => {
    setLoading(true);
    setSelectedIdx(null);
    const currentCategory = CATEGORIES.find(c => c.id === category)?.name;
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
    
    const prompt = `Generate a unique multiple-choice vocabulary question for a ${proficiency} level student of ${language}. 
    CONTEXT: Category is "${currentCategory}".
    GUIDELINES:
    - Focus on a ${type === 'mixed' ? 'noun or verb' : type}.
    - Include a pronunciation guide in IPA format.
    ${language === Language.BULGARIAN ? '- CRITICAL: Include a Romanized transliteration (Latin script version) of BOTH the word AND the example sentence.' : ''}
    - Avoid basics like "comer" unless A1. 
    - Provide 4 English options, example sentence, and its translation.`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              pronunciation: { type: Type.STRING, description: "IPA pronunciation guide" },
              transliteration: { type: Type.STRING, description: "Romanized/Latin script version of the word" },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctIndex: { type: Type.INTEGER },
              partOfSpeech: { type: Type.STRING },
              exampleSentence: { type: Type.STRING },
              exampleTransliteration: { type: Type.STRING, description: "Romanized/Latin script version of the example sentence" },
              exampleTranslation: { type: Type.STRING },
              translation: { type: Type.STRING }
            },
            required: ["word", "pronunciation", "options", "correctIndex", "partOfSpeech", "exampleSentence", "exampleTranslation", "translation"]
          }
        }
      });
      setQuestion(JSON.parse(response.text || '{}'));
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const fetchVault = async () => {
    setLoading(true);
    const currentCategory = CATEGORIES.find(c => c.id === category)?.name;
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
    
    const prompt = `Provide a list of 12 essential ${language} words/phrases for the ${proficiency} level in the category "${currentCategory}". 
    Include their English translation, IPA pronunciation, and a short context phrase.
    ${language === Language.BULGARIAN ? 'Include a Romanized transliteration (Latin script) for BOTH every word AND every context phrase.' : ''}`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                pronunciation: { type: Type.STRING },
                transliteration: { type: Type.STRING, description: "Romanized/Latin script version of the word" },
                translation: { type: Type.STRING },
                context: { type: Type.STRING },
                contextTransliteration: { type: Type.STRING, description: "Romanized/Latin script version of the context phrase" }
              },
              required: ["word", "pronunciation", "translation", "context"]
            }
          }
        }
      });
      setGlossary(JSON.parse(response.text || '[]'));
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => {
    if (mode === 'quiz') fetchQuestion();
    else fetchVault();
  }, [language, proficiency, type, category, mode]);

  const handleSelect = (idx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
    if (idx === question?.correctIndex) setStreak(s => s + 1);
    else setStreak(0);
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-lucky-gold/5 rounded-full blur-3xl"></div>
      
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
        <div className="flex items-center gap-6">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-lucky-gold flex items-center justify-center text-slate-900 shadow-lg shadow-lucky-gold/20">
                <i className="fas fa-flask"></i>
              </span>
              Vocab Lab
            </h2>
            <p className="text-slate-400 text-sm mt-1">Deep mastery of the Top 10,000 pool.</p>
          </div>
          
          <div className="flex bg-slate-800/80 p-1 rounded-xl border border-slate-700 ml-4">
            <button 
              onClick={() => setMode('quiz')}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'quiz' ? 'bg-lucky-gold text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Practice
            </button>
            <button 
              onClick={() => setMode('vault')}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'vault' ? 'bg-lucky-gold text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Word Vault
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-800/50 p-1 rounded-xl border border-slate-700">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                  category === cat.id ? 'bg-slate-700 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <i className={`fas ${cat.icon} ${category === cat.id ? cat.color : ''}`}></i>
                <span className="hidden sm:inline">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[400px] gap-4 animate-pulse">
            <div className="w-16 h-16 rounded-full border-4 border-lucky-gold/20 border-t-lucky-gold animate-spin"></div>
            <p className="text-lucky-gold font-bold uppercase tracking-widest text-xs">Accessing Dictionary...</p>
          </div>
        ) : mode === 'quiz' ? (
          question && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-lucky-blue/10 text-lucky-blue rounded-full text-[10px] font-bold uppercase tracking-widest border border-lucky-blue/20 mb-4">
                  <i className={`fas ${CATEGORIES.find(c => c.id === category)?.icon}`}></i>
                  {question.partOfSpeech} • {CATEGORIES.find(c => c.id === category)?.name}
                </div>
                
                <div className="flex items-center justify-center gap-4 mb-2">
                   <div className="flex flex-col items-center">
                      <h3 className="text-5xl font-black text-white tracking-tight uppercase">{question.word}</h3>
                      {language === Language.BULGARIAN && question.transliteration && (
                        <span className="text-lg font-bold text-amber-400/80 tracking-wide mt-1 italic">
                           ({question.transliteration})
                        </span>
                      )}
                   </div>
                   <button 
                    onClick={() => handlePlayAudio(question.word, 'quiz-main')}
                    className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-lucky-gold hover:bg-slate-700 transition-all shadow-lg"
                   >
                     {audioLoading === 'quiz-main' ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-volume-up"></i>}
                   </button>
                </div>
                <div className="text-lucky-gold/60 font-mono text-lg font-medium mb-2">{question.pronunciation}</div>
                <p className="text-slate-500 text-sm italic">Identify the correct translation</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {question.options.map((opt, i) => {
                  const isSelected = selectedIdx === i;
                  const isCorrectOption = question.correctIndex === i;
                  let btnStyle = "bg-slate-800/40 border-slate-700 hover:border-lucky-blue text-slate-300";
                  if (selectedIdx !== null) {
                    if (isCorrectOption) btnStyle = "bg-lucky-green/20 border-lucky-green text-lucky-green shadow-[0_0_20px_rgba(74,222,128,0.2)]";
                    else if (isSelected) btnStyle = "bg-red-500/20 border-red-500 text-red-400";
                    else btnStyle = "bg-slate-800/20 border-slate-800 text-slate-600 opacity-50";
                  }
                  return (
                    <button key={i} disabled={selectedIdx !== null} onClick={() => handleSelect(i)} className={`p-4 rounded-2xl border-2 font-bold text-lg transition-all flex justify-between items-center ${btnStyle}`}>
                      <span>{opt}</span>
                      {selectedIdx !== null && isCorrectOption && <i className="fas fa-check-circle"></i>}
                    </button>
                  );
                })}
              </div>

              {selectedIdx !== null && (
                <div className="p-6 bg-slate-800/50 border border-slate-700 rounded-2xl animate-in zoom-in-95 duration-300 border-l-lucky-gold">
                  <div className="flex items-start gap-4">
                    <button 
                      onClick={() => handlePlayAudio(question.exampleSentence, 'quiz-context')}
                      className="w-10 h-10 rounded-xl bg-lucky-blue/20 flex items-center justify-center text-lucky-blue mt-1 shrink-0"
                    >
                      {audioLoading === 'quiz-context' ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-volume-up"></i>}
                    </button>
                    <div className="space-y-3 w-full">
                      <div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase mb-1 tracking-widest">In Context</div>
                        <div className="flex flex-col gap-0.5">
                          <p className="text-slate-100 text-base font-medium leading-relaxed italic">"{question.exampleSentence}"</p>
                          {language === Language.BULGARIAN && question.exampleTransliteration && (
                            <p className="text-amber-400/70 text-sm italic ml-1">({question.exampleTransliteration})</p>
                          )}
                        </div>
                      </div>
                      <div className="pt-3 border-t border-slate-700/50">
                        <div className="text-[10px] text-lucky-gold font-bold uppercase mb-1 tracking-widest">Translation</div>
                        <p className="text-slate-400 text-sm">{question.exampleTranslation}</p>
                      </div>
                      <button onClick={fetchQuestion} className="w-full mt-4 py-3.5 bg-lucky-gold hover:bg-amber-400 text-slate-900 font-black uppercase tracking-widest text-xs rounded-xl transition-all">Summon Next Word</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        ) : (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-end mb-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-xl font-bold text-white uppercase tracking-tighter">Essential Vocabulary</h3>
                <p className="text-slate-500 text-xs">Browse {proficiency} with pronunciation and audio.</p>
              </div>
              <button onClick={fetchVault} className="text-[10px] font-bold text-lucky-gold uppercase hover:underline"><i className="fas fa-rotate mr-1"></i> Refresh List</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {glossary.map((item, i) => (
                <div key={i} className="bg-slate-800/40 border border-slate-700 p-4 rounded-2xl hover:border-lucky-gold/40 transition-all group">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex flex-col">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-black text-white group-hover:text-lucky-gold transition-colors">{item.word}</span>
                        {language === Language.BULGARIAN && item.transliteration && (
                          <span className="text-[11px] font-bold text-amber-400/60 italic">({item.transliteration})</span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">{item.pronunciation}</span>
                    </div>
                    <button 
                      onClick={() => handlePlayAudio(item.word, `vault-${i}`)}
                      className="text-slate-600 hover:text-lucky-gold transition-colors p-2"
                    >
                      {audioLoading === `vault-${i}` ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-volume-up"></i>}
                    </button>
                  </div>
                  <div className="text-lucky-blue font-bold text-xs uppercase tracking-widest mb-2">{item.translation}</div>
                  <div className="border-t border-slate-700/50 pt-2 flex flex-col gap-0.5">
                    <p className="text-slate-500 text-[11px] leading-relaxed italic">"{item.context}"</p>
                    {language === Language.BULGARIAN && item.contextTransliteration && (
                      <p className="text-amber-400/50 text-[10px] italic">({item.contextTransliteration})</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 pt-6 border-t border-slate-800 flex justify-between items-center">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Mastery Streak</span>
            <span className="text-lucky-gold font-black text-2xl flex items-center gap-2">
              <i className={`fas fa-fire ${streak > 0 ? 'animate-bounce text-orange-500' : 'opacity-20'}`}></i> {streak}
            </span>
          </div>
        </div>
        
        <div className="text-right">
           <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border-2 ${
             proficiency.includes('Beginner') ? 'border-lucky-green text-lucky-green bg-lucky-green/5' :
             proficiency.includes('Intermediate') ? 'border-lucky-blue text-lucky-blue bg-lucky-blue/5' :
             'border-lucky-coral text-lucky-coral bg-lucky-coral/5'
           }`}>
             Target: {proficiency}
           </span>
        </div>
      </div>
    </div>
  );
};

export default VocabLab;
