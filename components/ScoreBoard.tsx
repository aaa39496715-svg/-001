
import React from 'react';
import { ThemeColors } from '../types';

interface ScoreBoardProps {
  score: number;
  highScore: number;
  colors: ThemeColors;
}

const ScoreBoard: React.FC<ScoreBoardProps> = ({ score, highScore, colors }) => {
  return (
    <div className="flex flex-col items-start gap-1">
      <div 
        className="px-6 py-2 rounded-full text-xl font-black shadow-inner flex items-center gap-3 transition-transform duration-300"
        style={{ backgroundColor: colors.secondary + '44', color: colors.text }}
      >
        <span className="opacity-40 text-xs uppercase tracking-widest">Score</span>
        <span className="text-2xl tabular-nums" style={{ color: colors.accent }}>{score}</span>
      </div>
      {highScore > 0 && (
        <div className="ml-4 flex items-center gap-1.5 opacity-30">
          <span className="text-[9px] font-black uppercase tracking-tighter">Best</span>
          <span className="text-[10px] font-black">{highScore}</span>
        </div>
      )}
    </div>
  );
};

export default ScoreBoard;
