
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Language, Proficiency, Lesson, TranscriptionItem } from './types';
import { LESSONS } from './constants';
import { GeminiLiveManager } from './services/geminiLiveService';
import LanguageCard from './components/LanguageCard';
import ConversationLog from './components/ConversationLog';
import VocabLab from './components/VocabLab';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'lessons' | 'vocab'>('lessons');
  const [language, setLanguage] = useState<Language>(Language.SPANISH);
  const [proficiency, setProficiency] = useState<Proficiency>(Proficiency.A1);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcriptions, setTranscriptions] = useState<TranscriptionItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const liveManagerRef = useRef<GeminiLiveManager | null>(null);
  const currentTranscriptionRef = useRef<{ user: string; model: string }>({ user: '', model: '' });

  const startSession = async () => {
    if (!selectedLesson) return;

    try {
      setIsConnecting(true);
      setErrorMessage(null);
      setTranscriptions([]);
      currentTranscriptionRef.current = { user: '', model: '' };

      if (!liveManagerRef.current) {
        liveManagerRef.current = new GeminiLiveManager();
      }

      await liveManagerRef.current.connect(language, proficiency, selectedLesson, {
        onTranscription: (role, text) => {
          if (role === 'user') {
            currentTranscriptionRef.current.user += text;
          } else {
            currentTranscriptionRef.current.model += text;
          }
          
          setTranscriptions(prev => {
            const last = prev[prev.length - 1];
            if (last && last.role === role) {
              const updated = [...prev];
              updated[updated.length - 1] = { 
                ...last, 
                text: role === 'user' ? currentTranscriptionRef.current.user : currentTranscriptionRef.current.model 
              };
              return updated;
            } else {
              return [...prev, { role, text, timestamp: Date.now() }];
            }
          });
        },
        onTurnComplete: () => {
          currentTranscriptionRef.current.user = '';
          currentTranscriptionRef.current.model = '';
        },
        onOpen: () => {
          setIsConnecting(false);
          setIsConnected(true);
        },
        onClose: () => {
          setIsConnected(false);
          setIsConnecting(false);
        },
        onError: (err) => {
          setErrorMessage("Connection failed. Check your microphone.");
          setIsConnecting(false);
          setIsConnected(false);
        }
      });
    } catch (error) {
      console.error(error);
      setErrorMessage("An unexpected error occurred.");
      setIsConnecting(false);
    }
  };

  const endSession = () => {
    liveManagerRef.current?.disconnect();
    setIsConnected(false);
  };

  const currentLessons = LESSONS[language][proficiency];

  if (isConnected) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col">
        <header className="p-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center backdrop-blur-md sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center text-slate-900 shadow-[0_0_15px_rgba(251,191,36,0.4)]">
              <i className={`fas ${selectedLesson?.icon}`}></i>
            </div>
            <div>
              <h2 className="font-bold text-lg">{selectedLesson?.title}</h2>
              <div className="flex gap-2 items-center">
                <span className="text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-bold uppercase border border-amber-500/30">{proficiency.split(' ')[0]}</span>
                <span className="text-xs text-slate-400 font-medium">Practicing {language}</span>
              </div>
            </div>
          </div>
          <button 
            onClick={endSession}
            className="px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/50 rounded-lg text-sm font-semibold transition-all"
          >
            End Lesson
          </button>
        </header>

        <main className="flex-1 flex flex-col md:flex-row overflow-hidden h-[calc(100vh-80px)]">
          <div className="w-full md:w-1/2 flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900 to-amber-950/10 border-r border-slate-800">
            <div className="relative flex items-center justify-center">
              <div className="absolute w-72 h-72 bg-amber-500/10 rounded-full orb-pulse"></div>
              <div className="absolute w-56 h-56 bg-emerald-500/10 rounded-full animate-pulse blur-xl"></div>
              <div className="relative w-32 h-32 rounded-full bg-gradient-to-tr from-amber-500 via-orange-400 to-blue-500 flex items-center justify-center shadow-2xl shadow-amber-500/20 border border-white/20">
                <i className="fas fa-wave-square text-4xl text-white"></i>
              </div>
            </div>
            
            <div className="mt-12 text-center max-w-sm">
              <h3 className="text-2xl font-bold mb-2">Kenny is Listening</h3>
              <p className="text-slate-400 text-sm mb-6">Master your {language} through conversation. Stay calm and speak clearly.</p>
              
              <div className="bg-slate-800/80 border border-slate-700 p-5 rounded-2xl text-left shadow-xl">
                <div className="text-[10px] text-emerald-400 font-bold uppercase mb-1 tracking-widest flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span> Active Objective
                </div>
                <div className="text-slate-100 text-sm font-medium">{selectedLesson?.objective}</div>
                <div className="mt-3 pt-3 border-t border-slate-700">
                  <div className="text-[10px] text-amber-400 font-bold uppercase mb-1 tracking-widest">Grammar Focus</div>
                  <div className="text-slate-300 text-xs italic">{selectedLesson?.grammarFocus}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full md:w-1/2 flex flex-col bg-slate-900">
             <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/20">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <i className="fas fa-keyboard text-[10px] text-blue-400"></i> Live Log
                </h4>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                  <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Sync Active</span>
                </div>
             </div>
             <div className="flex-1 overflow-hidden">
                <ConversationLog transcriptions={transcriptions} sourceLanguage={language} />
             </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-12 max-w-6xl mx-auto flex flex-col gap-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-6xl font-black gradient-text mb-4 tracking-tighter">KennyChat.</h1>
          <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
            the greatest way to learn Spanish, German and Bulgarian in 2026.
          </p>
        </div>
        
        <div className="flex p-1.5 bg-slate-800/50 border border-slate-700 rounded-2xl">
          <button 
            onClick={() => setActiveTab('lessons')}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'lessons' ? 'bg-amber-500 text-slate-900 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <i className="fas fa-microphone-lines"></i> Voice Mastery
          </button>
          <button 
            onClick={() => setActiveTab('vocab')}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'vocab' ? 'bg-amber-500 text-slate-900 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <i className="fas fa-spell-check"></i> Vocab Lab
          </button>
        </div>
      </header>

      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl text-red-400 flex items-center gap-3">
          <i className="fas fa-circle-exclamation"></i>
          <p>{errorMessage}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1 space-y-6">
          <section>
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">1. Select Language</h2>
            <div className="flex flex-col gap-3">
              {[Language.SPANISH, Language.GERMAN, Language.BULGARIAN].map(l => (
                <LanguageCard key={l} language={l} isSelected={language === l} onSelect={(lang) => { setLanguage(lang); setSelectedLesson(null); }} />
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">2. Proficiency</h2>
            <div className="grid grid-cols-1 gap-2">
              {Object.values(Proficiency).map(p => (
                <button
                  key={p}
                  onClick={() => { setProficiency(p); setSelectedLesson(null); }}
                  className={`px-4 py-3 rounded-xl text-xs font-bold text-left border transition-all ${
                    proficiency === p 
                    ? 'bg-amber-500 border-amber-400 text-slate-900 shadow-lg shadow-amber-500/20 scale-[1.02]' 
                    : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-amber-500/50 hover:bg-slate-800'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </section>
        </aside>

        <main className="lg:col-span-3">
          {activeTab === 'lessons' ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
              <section>
                <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span> 3. Choose Mastery Lesson
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentLessons.map((lesson) => (
                    <button
                      key={lesson.id}
                      onClick={() => setSelectedLesson(lesson)}
                      className={`p-6 rounded-2xl border transition-all text-left flex flex-col gap-3 group relative overflow-hidden ${
                        selectedLesson?.id === lesson.id 
                          ? 'bg-amber-500/5 border-amber-500 ring-2 ring-amber-500/20' 
                          : 'bg-slate-800/40 border-slate-700 hover:bg-slate-800/60 hover:border-blue-400/50'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-2 transition-all ${
                        selectedLesson?.id === lesson.id 
                        ? 'bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/30' 
                        : 'bg-slate-700 text-amber-400 group-hover:bg-amber-500/20'
                      }`}>
                        <i className={`fas ${lesson.icon}`}></i>
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-white group-hover:text-amber-400 transition-colors">{lesson.title}</h3>
                        <p className="text-sm text-slate-400 mt-1 leading-relaxed">{lesson.description}</p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-700/50 flex flex-col gap-2">
                         <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-tighter flex items-center gap-1">
                           <i className="fas fa-bullseye"></i> Goal: {lesson.objective}
                         </span>
                         <span className="text-[10px] font-bold text-blue-400 uppercase tracking-tighter flex items-center gap-1">
                           <i className="fas fa-book"></i> Focus: {lesson.grammarFocus}
                         </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              <section className="bg-gradient-to-r from-slate-800/50 to-slate-900/50 border border-slate-700 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl"></div>
                <div className="max-w-md relative z-10">
                  <h2 className="text-2xl font-bold mb-2 text-white">Start Your Journey</h2>
                  <p className="text-slate-400 text-sm">Practicing {language} with our 2026-inspired AI laboratory ensures stability and success in your speech.</p>
                </div>
                <button
                  onClick={startSession}
                  disabled={!selectedLesson || isConnecting}
                  className={`px-10 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all relative z-10 ${
                    !selectedLesson || isConnecting
                      ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-900 shadow-xl shadow-amber-500/20 active:scale-95'
                  }`}
                >
                  {isConnecting ? (
                    <><i className="fas fa-spinner animate-spin"></i> Syncing Kenny...</>
                  ) : (
                    <><i className="fas fa-microphone"></i> Begin Lesson</>
                  )}
                </button>
              </section>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-left-4 duration-500">
              <VocabLab language={language} proficiency={proficiency} />
            </div>
          )}
        </main>
      </div>

      <footer className="mt-auto py-12 border-t border-slate-800 text-center text-slate-500 text-sm">
        <div className="flex justify-center gap-8 mb-6">
           <span className="flex items-center gap-2 text-emerald-400/70 text-xs font-bold uppercase"><i className="fas fa-seedling"></i> Prosperity</span>
           <span className="flex items-center gap-2 text-blue-400/70 text-xs font-bold uppercase"><i className="fas fa-anchor"></i> Stability</span>
           <span className="flex items-center gap-2 text-amber-500/70 text-xs font-bold uppercase"><i className="fas fa-crown"></i> Success</span>
        </div>
        <p>© {new Date().getFullYear()} KennyChat Learning Laboratory — Year of the Horse</p>
      </footer>
    </div>
  );
};

export default App;
