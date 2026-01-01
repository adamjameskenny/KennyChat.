
import React from 'react';
import { Lesson } from '../types';

interface ScenarioCardProps {
  scenario: Lesson;
  isSelected: boolean;
  onSelect: (scenario: Lesson) => void;
}

const ScenarioCard: React.FC<ScenarioCardProps> = ({ scenario, isSelected, onSelect }) => {
  return (
    <button
      onClick={() => onSelect(scenario)}
      className={`p-5 rounded-2xl border transition-all duration-300 text-left flex flex-col gap-3 group relative overflow-hidden ${
        isSelected 
          ? 'bg-blue-600/10 border-blue-400 ring-2 ring-blue-400/20' 
          : 'bg-slate-800/40 border-slate-700 hover:bg-slate-800/60 hover:border-amber-500/30'
      }`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all ${
        isSelected 
        ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' 
        : 'bg-slate-700 text-blue-400 group-hover:bg-blue-500/20 group-hover:text-blue-200'
      }`}>
        <i className={`fas ${scenario.icon}`}></i>
      </div>
      <div>
        <h3 className={`font-bold text-lg transition-colors ${isSelected ? 'text-blue-400' : 'text-slate-100 group-hover:text-amber-400'}`}>
          {scenario.title}
        </h3>
        <p className={`text-sm mt-1 leading-relaxed ${isSelected ? 'text-blue-100/70' : 'text-slate-400'}`}>
          {scenario.description}
        </p>
      </div>
    </button>
  );
};

export default ScenarioCard;
