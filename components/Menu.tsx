
import React from 'react';
import { ThemeColors, Difficulty } from '../types';

interface MenuProps {
  colors: ThemeColors;
  onStart: (difficulty: Difficulty) => void;
  highScore: number;
}

const Menu: React.FC<MenuProps> = ({ colors, onStart, highScore }) => {
  const difficulties: { type: Difficulty; label: string; sub: string; emoji: string; color: string }[] = [
    { type: 'easy', label: 'Easy', sub: '초보 🐣', emoji: '1~10 더하기/빼기', color: '#80ED99' },
    { type: 'normal', label: 'Normal', sub: '중수 🐥', emoji: '두 자리 수 받아올림', color: '#FFD60A' },
    { type: 'hard', label: 'Hard', sub: '고수 🦅', emoji: '세 자리 수 & 사칙연산', color: '#FF4D6D' },
  ];

  return (
    <div className="flex-1 w-full max-w-sm flex flex-col items-center justify-center gap-6 animate-fade-in">
      <div className="text-center">
        <div 
          className="w-40 h-40 rounded-[54px] bg-white shadow-2xl flex items-center justify-center mx-auto mb-6 animate-jelly-bounce relative"
          style={{ color: colors.primary }}
        >
          <span className="text-7xl select-none">💡</span>
          <div className="absolute -top-2 -right-2 text-2xl animate-pulse">✨</div>
          <div className="absolute top-1/2 -left-6 text-xl animate-bounce delay-100">⭐</div>
        </div>
        
        <h2 className="text-5xl font-black mb-1 tracking-tighter" style={{ color: colors.primary }}>
          암산왕
        </h2>
        <p className="font-bold opacity-60 text-base mb-4">즐거운 암산 트레이닝!</p>
        
        {highScore > 0 && (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-sm rounded-full shadow-sm border border-white">
            <span className="text-[10px] font-black opacity-40 uppercase tracking-widest">Best Score</span>
            <span className="text-sm font-black" style={{ color: colors.accent }}>{highScore}</span>
          </div>
        )}
      </div>

      <div className="w-full flex flex-col gap-3.5 mt-2">
        {difficulties.map((diff) => (
          <button
            key={diff.type}
            onClick={() => onStart(diff.type)}
            className="w-full bg-white p-5 rounded-[32px] shadow-xl flex items-center justify-between jelly-button group hover:scale-[1.02] transition-transform"
          >
            <div className="flex flex-col items-start text-left">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-40">{diff.label}</span>
              <span className="text-xl font-black" style={{ color: colors.text }}>{diff.sub}</span>
              <span className="text-[11px] font-bold opacity-40 mt-0.5">{diff.emoji}</span>
            </div>
            <div 
              className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-lg transform transition-transform group-hover:rotate-12"
              style={{ backgroundColor: diff.color }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Menu;
