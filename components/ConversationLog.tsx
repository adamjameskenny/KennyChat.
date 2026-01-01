
import React, { useEffect, useRef } from 'react';
import { TranscriptionItem, Language } from '../types';
import TranslatableWord from './TranslatableWord';

interface ConversationLogProps {
  transcriptions: TranscriptionItem[];
  sourceLanguage: Language;
}

const ConversationLog: React.FC<ConversationLogProps> = ({ transcriptions, sourceLanguage }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcriptions]);

  const renderText = (text: string) => {
    const tokens = text.split(/(\s+)/);
    
    return tokens.map((token, i) => {
      if (/\s+/.test(token)) return <span key={i}>{token}</span>;
      
      const match = token.match(/^([\p{L}\p{N}'’-]+)([^\p{L}\p{N}]*)$/u);
      if (match) {
        const [_, word, punctuation] = match;
        return (
          <React.Fragment key={i}>
            <TranslatableWord word={word} sourceLanguage={sourceLanguage} />
            {punctuation}
          </React.Fragment>
        );
      }
      
      return <TranslatableWord key={i} word={token} sourceLanguage={sourceLanguage} />;
    });
  };

  if (transcriptions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500 italic p-8 text-center">
        <div className="relative mb-6">
           <i className="fas fa-microphone-lines text-5xl opacity-10"></i>
           <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 bg-amber-500/5 rounded-full animate-ping"></div>
           </div>
        </div>
        <p className="text-sm font-medium">Ready when you are...</p>
        <p className="text-xs opacity-50 mt-1">Start speaking to begin the structured session.</p>
      </div>
    );
  }

  return (
    <div 
      ref={scrollRef}
      className="flex flex-col gap-5 overflow-y-auto h-full p-6 scroll-smooth"
    >
      {transcriptions.map((item, index) => (
        <div 
          key={index} 
          className={`flex flex-col ${item.role === 'user' ? 'items-end' : 'items-start'}`}
        >
          <div className={`max-w-[85%] rounded-2xl px-5 py-3 text-sm md:text-base leading-relaxed shadow-lg ${
            item.role === 'user' 
              ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-900/10 border border-blue-500/30' 
              : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700 border-l-amber-500/50'
          }`}>
            {renderText(item.text)}
          </div>
          <div className={`flex items-center gap-1.5 mt-1.5 px-1 ${item.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <span className={`text-[9px] uppercase tracking-widest font-bold ${item.role === 'user' ? 'text-blue-400' : 'text-amber-500'}`}>
              {item.role === 'user' ? 'Stability' : 'Kenny'}
            </span>
            <span className="text-[8px] text-slate-600 font-mono">
              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ConversationLog;
