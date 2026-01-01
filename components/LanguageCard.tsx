
import React from 'react';
import { Language } from '../types';

interface LanguageCardProps {
  language: Language;
  isSelected: boolean;
  onSelect: (lang: Language) => void;
}

const LANGUAGE_FLAGS: Record<Language, string[]> = {
  [Language.SPANISH]: ['🇪🇸', '🇲🇽', '🇦🇷', '🇨🇴', '🇨🇱'],
  [Language.GERMAN]: ['🇩🇪', '🇦🇹', '🇨🇭'],
  [Language.BULGARIAN]: ['🇧🇬']
};

const LanguageCard: React.FC<LanguageCardProps> = ({ language, isSelected, onSelect }) => {
  const flags = LANGUAGE_FLAGS[language];

  return (
    <button
      onClick={() => onSelect(language)}
      className={`px-5 py-4 rounded-2xl border transition-all duration-300 text-left flex items-center gap-4 group ${
        isSelected 
          ? 'bg-amber-500 border-amber-400 text-slate-900 shadow-xl shadow-amber-500/10 scale-[1.02]' 
          : 'bg-slate-800/40 border-slate-700 text-slate-300 hover:border-amber-500/40 hover:bg-slate-800'
      }`}
    >
      <div className="flex flex-col flex-1">
        <div className="flex items-center justify-between">
          <span className="font-bold text-sm uppercase tracking-wide">{language}</span>
          <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
            {flags.map((flag, idx) => (
              <span key={idx} className="text-lg leading-none drop-shadow-sm filter contrast-[1.1]">
                {flag}
              </span>
            ))}
          </div>
        </div>
        <span className={`text-[10px] mt-0.5 ${isSelected ? 'text-slate-700' : 'text-slate-500'} font-bold`}>
           {language === Language.SPANISH ? 'Español' : language === Language.GERMAN ? 'Deutsch' : 'Български'}
        </span>
      </div>
    </button>
  );
};

export default LanguageCard;
