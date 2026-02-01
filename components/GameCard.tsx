
import React from 'react';
import { Question, ThemeColors, Operator } from '../types';

interface GameCardProps {
  question: Question | null;
  userInput: string;
  colors: ThemeColors;
  isCorrect: boolean;
  level: number;
  progress: number;
  combo: number;
}

const GameCard: React.FC<GameCardProps> = ({ 
  question, 
  userInput, 
  colors, 
  isCorrect,
  level,
  progress,
  combo
}) => {
  if (!question) return null;

  const isBoss = progress === 9;

  const getOperatorSymbol = (op: Operator) => {
    switch (op) {
      case '*': return '×';
      case '/': return '÷';
      default: return op;
    }
  };

  return (
    <div 
      className={`w-full bg-white rounded-[40px] shadow-2xl p-8 flex flex-col items-center justify-center transition-all duration-300 border-b-8 relative ${
        isCorrect ? 'scale-105 border-green-400' : isBoss ? 'border-red-500 ring-4 ring-red-100' : 'border-black/5'
      }`}
      style={{ color: colors.text }}
    >
      {/* Level Badge */}
      <div 
        className={`absolute -top-4 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full text-sm font-black text-white shadow-lg flex items-center gap-2 transition-colors ${isBoss ? 'bg-red-600 scale-110' : ''}`}
        style={{ backgroundColor: isBoss ? undefined : colors.accent }}
      >
        <span>{isBoss ? '🔥 BOSS' : `Lv.${level}`}</span>
        <span className="opacity-60 text-xs">|</span>
        <span className="tabular-nums">{progress}/10</span>
      </div>

      {/* Combo Badge */}
      {combo > 1 && (
        <div className="absolute top-4 right-4 flex flex-col items-center animate-bounce">
          <span className="text-[10px] font-black uppercase tracking-tighter opacity-40">Combo</span>
          <span className="text-2xl font-black" style={{ color: colors.accent }}>{combo}</span>
        </div>
      )}

      {/* Equation Area */}
      <div className={`flex items-center gap-3 md:gap-4 text-4xl md:text-5xl font-black mt-2 transition-transform ${isBoss ? 'scale-110' : ''}`}>
        <span className="opacity-80 tabular-nums">
          {question.pattern === 'op1' ? '?' : question.num1}
        </span>
        <span className="text-3xl" style={{ color: isBoss ? '#dc2626' : colors.primary }}>{getOperatorSymbol(question.operator)}</span>
        <span className="opacity-80 tabular-nums">
          {question.pattern === 'op2' ? '?' : question.num2}
        </span>
        <span className="text-3xl" style={{ color: isBoss ? '#dc2626' : colors.primary }}>=</span>
        {question.pattern !== 'result' ? (
           <span className="opacity-80 tabular-nums">{question.result}</span>
        ) : (
           <span className="opacity-30 tabular-nums">?</span>
        )}
      </div>
      
      {/* Answer Box */}
      <div 
        className={`mt-6 min-w-[150px] h-[72px] rounded-[28px] flex items-center justify-center text-5xl font-black border-4 border-dashed transition-all duration-300 ${
          userInput ? 'border-transparent bg-gray-50' : isBoss ? 'border-red-200' : 'border-gray-200'
        }`}
        style={{ color: isCorrect ? '#4ade80' : isBoss ? '#dc2626' : colors.primary }}
      >
        {userInput || <span className="opacity-15">?</span>}
      </div>

      {/* Progress Bar (Level Gauge) */}
      <div className="w-full max-w-[220px] mt-8 flex flex-col items-center gap-2">
        <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden border border-gray-50 shadow-inner">
          <div 
            className="h-full transition-all duration-500 ease-out rounded-full"
            style={{ 
              width: `${(progress / 10) * 100}%`,
              backgroundColor: isBoss ? '#dc2626' : colors.primary
            }}
          />
        </div>
        <span className="text-[9px] font-black uppercase tracking-widest opacity-30">
          {isBoss ? 'Finish the Boss!' : 'Progress to next level'}
        </span>
      </div>
    </div>
  );
};

export default GameCard;
