
import React from 'react';
import { ThemeType, ThemeColors, Difficulty } from '../types';
import { THEMES } from '../constants';

interface HeaderProps {
  currentTheme: ThemeType;
  onThemeChange: (theme: ThemeType) => void;
  colors: ThemeColors;
  showBack?: boolean;
  onBack?: () => void;
  difficulty?: Difficulty;
  isMuted: boolean;
  onMuteToggle: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  currentTheme, 
  onThemeChange, 
  colors, 
  showBack, 
  onBack, 
  difficulty,
  isMuted,
  onMuteToggle
}) => {
  const themeOptions: { type: ThemeType; emoji: string; color: string }[] = [
    { type: 'berry', emoji: '🍓', color: THEMES.berry.primary },
    { type: 'mint', emoji: '🌿', color: THEMES.mint.primary },
    { type: 'lemon', emoji: '🍋', color: THEMES.lemon.primary },
  ];

  const difficultyLabels: Record<Difficulty, { text: string; emoji: string }> = {
    easy: { text: 'Easy', emoji: '🐣' },
    normal: { text: 'Normal', emoji: '🐥' },
    hard: { text: 'Hard', emoji: '🦅' },
  };

  return (
    <header className="pt-8 pb-4 px-6 flex justify-between items-center relative z-10">
      <div className="flex items-center gap-4">
        {showBack && (
          <button 
            onClick={onBack}
            className="w-12 h-12 rounded-full bg-white shadow-md flex items-center justify-center jelly-button"
            style={{ color: colors.primary }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          </button>
        )}
        <div className="flex flex-col">
          <h1 className="text-2xl font-black tracking-tight leading-none" style={{ color: colors.primary }}>
            암산왕
          </h1>
          {difficulty && (
            <span className="text-xs font-bold uppercase tracking-widest mt-1 opacity-60">
              {difficultyLabels[difficulty].emoji} {difficultyLabels[difficulty].text}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Sound Toggle Button */}
        <button
          onClick={onMuteToggle}
          className="w-10 h-10 rounded-full bg-white/60 backdrop-blur-sm shadow-sm flex items-center justify-center jelly-button"
          style={{ color: isMuted ? '#94a3b8' : colors.primary }}
        >
          {isMuted ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6"/></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
          )}
        </button>

        <div className="flex gap-2 bg-white/50 backdrop-blur-sm p-1.5 rounded-[32px] shadow-sm">
          {themeOptions.map((opt) => (
            <button
              key={opt.type}
              onClick={() => onThemeChange(opt.type)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 transform jelly-button ${
                currentTheme === opt.type ? 'scale-110 shadow-md ring-4 ring-white' : 'scale-90 opacity-40'
              }`}
              style={{ backgroundColor: opt.color }}
              aria-label={`Switch to ${opt.type} theme`}
            >
              <span className="text-sm">{opt.emoji}</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Header;
