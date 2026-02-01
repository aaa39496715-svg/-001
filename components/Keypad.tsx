
import React from 'react';
import { ThemeColors } from '../types';

interface KeypadProps {
  onKeyPress: (key: string) => void;
  colors: ThemeColors;
}

const Keypad: React.FC<KeypadProps> = ({ onKeyPress, colors }) => {
  const keys = [
    '1', '2', '3',
    '4', '5', '6',
    '7', '8', '9',
    'DEL', '0', 'OK'
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {keys.map((key) => {
        const isAction = key === 'DEL' || key === 'OK';
        return (
          <button
            key={key}
            // onPointerDown을 사용하여 터치 시작 즉시 입력을 인식하도록 개선
            onPointerDown={(e) => {
              e.preventDefault(); // 더블 탭 확대 등 기본 동작 방지
              onKeyPress(key);
            }}
            className={`
              h-20 rounded-[32px] text-2xl font-black shadow-lg jelly-button
              transition-all duration-100 flex items-center justify-center
              active:opacity-80 select-none
            `}
            style={{
              backgroundColor: isAction ? (key === 'OK' ? colors.primary : colors.secondary) : 'white',
              color: isAction ? (key === 'OK' ? 'white' : colors.text) : colors.text,
              touchAction: 'manipulation'
            }}
          >
            {key === 'DEL' ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
            ) : key}
          </button>
        );
      })}
    </div>
  );
};

export default Keypad;