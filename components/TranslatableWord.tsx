
import React, { useState, useRef } from 'react';
import { translateWord } from '../services/translationService';
import { Language } from '../types';

interface TranslatableWordProps {
  word: string;
  sourceLanguage: Language;
}

const TranslatableWord: React.FC<TranslatableWordProps> = ({ word, sourceLanguage }) => {
  const [data, setData] = useState<{ translation: string; transliteration?: string } | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const handleMouseEnter = async () => {
    setIsHovered(true);
    if (!data && !isLoading) {
      setIsLoading(true);
      timeoutRef.current = window.setTimeout(async () => {
        const result = await translateWord(word, sourceLanguage);
        setData(result);
        setIsLoading(false);
      }, 200);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  const isPunctuation = /^[^\p{L}\p{N}]+$/u.test(word);

  if (isPunctuation) {
    return <span>{word}</span>;
  }

  return (
    <span 
      className="relative inline-block cursor-help group mx-[1px]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <span className={`transition-all rounded px-0.5 ${isHovered ? 'bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/30' : ''}`}>
        {word}
      </span>
      
      {isHovered && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 z-[100] pointer-events-none">
          <div className="bg-slate-800 text-white text-xs py-2 px-4 rounded-xl shadow-2xl border border-amber-500/40 whitespace-nowrap animate-in fade-in slide-in-from-bottom-2 duration-200">
            {isLoading ? (
              <span className="flex items-center gap-2">
                <i className="fas fa-circle-notch animate-spin text-amber-500 text-[10px]"></i>
                <span className="text-slate-400">Seeking meaning...</span>
              </span>
            ) : (
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[9px] text-amber-500 font-bold uppercase tracking-widest opacity-70">Translation</span>
                  {data?.transliteration && (
                    <span className="text-[9px] text-blue-400 font-bold uppercase tracking-widest opacity-70">Romanized</span>
                  )}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-sm tracking-tight">{data?.translation}</span>
                  {data?.transliteration && (
                    <span className="text-[11px] text-slate-400 italic">({data.transliteration})</span>
                  )}
                </div>
              </div>
            )}
            {/* Tooltip Arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-[6px] border-transparent border-t-amber-500/40"></div>
          </div>
        </div>
      )}
    </span>
  );
};

export default TranslatableWord;
