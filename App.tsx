
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { THEMES } from './constants';
import { ThemeType, Question, Difficulty, GameStatus, Operator, QuestionPattern } from './types';
import Header from './components/Header';
import GameCard from './components/GameCard';
import Keypad from './components/Keypad';
import ScoreBoard from './components/ScoreBoard';
import Menu from './components/Menu';

const App: React.FC = () => {
  const [currentTheme, setCurrentTheme] = useState<ThemeType>('berry');
  const [gameStatus, setGameStatus] = useState<GameStatus>('menu');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [correctInLevel, setCorrectInLevel] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [userInput, setUserInput] = useState('');
  
  // Feedback States
  const [isShaking, setIsShaking] = useState(false);
  const [isCorrectFeedback, setIsCorrectFeedback] = useState(false);
  const [isLevelUp, setIsLevelUp] = useState(false);
  const [combo, setCombo] = useState(0);
  
  // Revive States
  const [hasRevived, setHasRevived] = useState(false);
  const [showRevivePopup, setShowRevivePopup] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [adCountdown, setAdCountdown] = useState(3);

  const colors = THEMES[currentTheme];
  const timerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastActionRef = useRef<number>(Date.now());
  
  const INITIAL_TIME = 30;
  const MAX_TIME_LIMIT = 60; 
  const CORRECT_BONUS = 2;   
  const PENALTY = 5;         
  const LEVEL_UP_BONUS = 10;
  const REVIVE_BONUS = 15;

  // Boss State
  const isBoss = gameStatus === 'playing' && correctInLevel === 9;

  const playSound = useCallback((type: 'click' | 'correct' | 'wrong' | 'levelUp' | 'gameOver', comboValue: number = 0) => {
    if (isMuted) return;
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const playTone = (freq: number, type: OscillatorType, duration: number, startTime: number = ctx.currentTime, volume: number = 0.3) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    switch (type) {
      case 'click': playTone(800, 'sine', 0.05); break;
      case 'correct': 
        const pitchFactor = Math.min(1.8, 1 + (comboValue * 0.05));
        playTone(880 * pitchFactor, 'sine', 0.1, ctx.currentTime, 0.2); 
        playTone(1100 * pitchFactor, 'sine', 0.1, ctx.currentTime + 0.1, 0.2); 
        break;
      case 'wrong': playTone(150, 'sawtooth', 0.2, ctx.currentTime, 0.2); break;
      case 'levelUp': [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => playTone(f, 'sine', 0.2, ctx.currentTime + i * 0.1, 0.2)); break;
      case 'gameOver': [440, 349.23, 329.63, 261.63].forEach((f, i) => playTone(f, 'triangle', 0.3, ctx.currentTime + i * 0.15, 0.2)); break;
    }
  }, [isMuted]);

  useEffect(() => {
    const saved = localStorage.getItem('brain-pop-high-score');
    if (saved) setHighScore(parseInt(saved));
  }, []);

  const generateNewQuestion = useCallback((diff: Difficulty, currentLevel: number) => {
    let n1 = 0, n2 = 0, result = 0, answer = 0;
    let operator: Operator = '+';
    let pattern: QuestionPattern = 'result';

    // Randomly select pattern for all difficulties (A, B, or C)
    const patternRand = Math.random();
    if (patternRand < 0.33) pattern = 'result';
    else if (patternRand < 0.66) pattern = 'op2';
    else pattern = 'op1';

    if (diff === 'easy') {
      n1 = Math.floor(Math.random() * 10) + 1;
      n2 = Math.floor(Math.random() * 10) + 1;
      operator = Math.random() > 0.5 ? '+' : '-';
      if (operator === '-' && n1 < n2) [n1, n2] = [n2, n1];
    } else {
      if (diff === 'normal') {
        // Nerfed Normal Mode: Starts at 5~30 and scales with level
        operator = Math.random() > 0.5 ? '+' : '-';
        const maxVal = Math.min(99, 20 + (currentLevel * 10)); // Level 1: 30, Level 2: 40, etc.
        n1 = Math.floor(Math.random() * (maxVal - 5 + 1)) + 5;
        n2 = Math.floor(Math.random() * (maxVal - 5 + 1)) + 5;
        if (operator === '-' && n1 < n2) [n1, n2] = [n2, n1];
      } else {
        const mode = Math.random();
        if (mode < 0.4) {
          operator = Math.random() > 0.5 ? '+' : '-';
          n1 = Math.floor(Math.random() * 899) + 100;
          n2 = Math.floor(Math.random() * 899) + 100;
          if (operator === '-' && n1 < n2) [n1, n2] = [n2, n1];
        } else if (mode < 0.7) {
          operator = '*';
          n1 = Math.floor(Math.random() * 90) + 10;
          n2 = Math.floor(Math.random() * 8) + 2;
        } else {
          operator = '/';
          const quotient = Math.floor(Math.random() * 90) + 10;
          n2 = Math.floor(Math.random() * 8) + 2;
          n1 = quotient * n2;
        }
      }
    }

    if (operator === '-') result = n1 - n2;
    else if (operator === '*') result = n1 * n2;
    else if (operator === '/') result = n1 / n2;
    else result = n1 + n2;

    if (pattern === 'op1') answer = n1;
    else if (pattern === 'op2') answer = n2;
    else answer = result;

    setCurrentQuestion({ num1: n1, num2: n2, operator, result, answer, pattern });
    setUserInput('');
    lastActionRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (gameStatus === 'playing') {
      const checkInactivity = setInterval(() => {
        if (Date.now() - lastActionRef.current > 3000) {
          if (combo > 0) setCombo(0);
        }
      }, 500);
      return () => clearInterval(checkInactivity);
    }
  }, [gameStatus, combo]);

  const startGame = (diff: Difficulty) => {
    playSound('click');
    setDifficulty(diff);
    setScore(0); setLevel(1); setCorrectInLevel(0); setCombo(0);
    setTimeLeft(INITIAL_TIME); setHasRevived(false); setShowRevivePopup(false); setIsNewRecord(false);
    setGameStatus('playing'); generateNewQuestion(diff, 1);
  };

  const handleBack = () => {
    playSound('click');
    if (timerRef.current) window.clearInterval(timerRef.current);
    setGameStatus('menu');
  };

  const finalizeGame = () => {
    playSound('gameOver');
    if (timerRef.current) window.clearInterval(timerRef.current);
    setShowRevivePopup(false); setGameStatus('gameover');
    if (score > highScore) {
      setHighScore(score); setIsNewRecord(true);
      localStorage.setItem('brain-pop-high-score', score.toString());
    }
  };

  const handleRevive = () => {
    if (isWatchingAd) return;
    setIsWatchingAd(true); setAdCountdown(3);
    const cdInterval = window.setInterval(() => {
      setAdCountdown(prev => { if (prev <= 1) { window.clearInterval(cdInterval); return 0; } return prev - 1; });
    }, 1000);
    setTimeout(() => {
      setHasRevived(true); setShowRevivePopup(false); setIsWatchingAd(false);
      setTimeLeft(REVIVE_BONUS); setGameStatus('playing'); playSound('correct', 0);
      lastActionRef.current = Date.now();
    }, 3000);
  };

  useEffect(() => {
    if (gameStatus === 'playing' && difficulty !== 'easy') {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) window.clearInterval(timerRef.current);
            if (!hasRevived) { setShowRevivePopup(true); setGameStatus('gameover'); return 0; } 
            else { finalizeGame(); return 0; }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [gameStatus, difficulty, hasRevived]);

  const handleKeyPress = (key: string) => {
    if (gameStatus !== 'playing') return;
    playSound('click');
    lastActionRef.current = Date.now();
    if (key === 'DEL') setUserInput((prev) => prev.slice(0, -1));
    else if (key === 'OK') checkAnswer();
    else if (userInput.length < 5) setUserInput((prev) => prev + key);
  };

  const checkAnswer = () => {
    if (!currentQuestion || userInput === '') return;
    const userAns = parseInt(userInput);
    
    if (userAns === currentQuestion.answer) {
      const newCombo = combo + 1;
      playSound('correct', newCombo);
      setIsCorrectFeedback(true);
      setCombo(newCombo);
      
      let nextLevel = level;
      let nextCorrectCount = correctInLevel + 1;
      if (difficulty !== 'easy') setTimeLeft(prev => Math.min(MAX_TIME_LIMIT, prev + CORRECT_BONUS));

      if (nextCorrectCount >= 10) {
        playSound('levelUp');
        nextLevel = level + 1;
        nextCorrectCount = 0;
        setLevel(nextLevel);
        setCorrectInLevel(0);
        if (difficulty !== 'easy') setTimeLeft(prev => Math.min(MAX_TIME_LIMIT, prev + LEVEL_UP_BONUS));
        setIsLevelUp(true);
        setTimeout(() => setIsLevelUp(false), 1500);
      } else {
        setCorrectInLevel(nextCorrectCount);
      }

      const scoreGain = (difficulty === 'hard' ? 30 : difficulty === 'normal' ? 20 : 10) + (newCombo * 2) + (isBoss ? 50 : 0);
      setScore(prev => prev + scoreGain);

      setTimeout(() => {
        setIsCorrectFeedback(false);
        generateNewQuestion(difficulty, nextLevel);
      }, 400);
    } else {
      playSound('wrong');
      setCombo(0);
      if (difficulty !== 'easy') setTimeLeft(prev => Math.max(0, prev - PENALTY));
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      setUserInput('');
    }
  };

  // Determine background style based on combo and boss state
  const getBackgroundStyle = () => {
    if (isBoss) return { backgroundColor: '#FFCDD2' };
    if (combo >= 10) return {}; // Handled by animate-fever class
    if (combo >= 5) return { backgroundColor: colors.secondary };
    return { backgroundColor: colors.background };
  };

  const mainContainerClasses = `h-screen w-full flex flex-col transition-colors duration-700 overflow-hidden ${isShaking ? 'animate-shake' : ''} ${combo >= 10 && !isBoss ? 'animate-fever' : ''}`;

  return (
    <div className={mainContainerClasses} style={{ ...getBackgroundStyle(), color: colors.text }}>
      <Header currentTheme={currentTheme} onThemeChange={setCurrentTheme} colors={colors} showBack={gameStatus !== 'menu'} onBack={handleBack} difficulty={gameStatus !== 'menu' ? difficulty : undefined} isMuted={isMuted} onMuteToggle={() => setIsMuted(!isMuted)} />
      
      {gameStatus === 'playing' && difficulty !== 'easy' && (
        <div className="w-full px-6 -mt-2 mb-2">
          <div className="w-full h-3 bg-white/50 rounded-full overflow-hidden shadow-inner border border-white">
            <div className={`h-full transition-all duration-1000 linear ${timeLeft < 10 || isBoss ? 'bg-red-500 animate-pulse' : ''}`} style={{ width: `${(timeLeft / INITIAL_TIME) * 100}%`, backgroundColor: (timeLeft < 10 || isBoss) ? undefined : colors.primary }} />
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col items-center px-6 pb-6 relative">
        {gameStatus === 'menu' && <div className="flex-1 flex flex-col items-center justify-center w-full"><Menu colors={colors} onStart={startGame} highScore={highScore} /></div>}

        {(gameStatus === 'playing' || showRevivePopup) && (
          <div className="flex-1 flex flex-col items-center justify-center w-full max-w-sm gap-4">
            <div className="flex w-full justify-between items-end mb-1">
              <ScoreBoard score={score} highScore={highScore} colors={colors} />
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-black opacity-40 uppercase tracking-widest">Time Left</span>
                <span className={`text-3xl font-black tabular-nums transition-colors ${timeLeft < 10 || isBoss ? 'text-red-500 animate-pulse' : ''}`}>{difficulty === 'easy' ? '∞' : `${timeLeft}s`}</span>
              </div>
            </div>
            
            <div className={`w-full flex flex-col justify-center items-center py-2 relative`}>
              {isBoss && (
                <div className="absolute -top-10 z-[60] animate-shake">
                  <span className="bg-red-600 text-white px-6 py-1 rounded-full text-lg font-black italic shadow-xl tracking-wider">
                    🔥 BOSS BATTLE 🔥
                  </span>
                </div>
              )}

              {isLevelUp && (
                <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
                  <div className="bg-white/95 backdrop-blur-md px-12 py-8 rounded-[48px] shadow-2xl border-4 border-yellow-400 scale-110 animate-bounce flex flex-col items-center">
                    <span className="text-6xl mb-2">🚀</span>
                    <span className="text-4xl font-black text-yellow-500">LEVEL UP!</span>
                    <span className="text-lg font-bold text-green-500 mt-2">+10 SEC BONUS</span>
                  </div>
                </div>
              )}

              <GameCard question={currentQuestion} userInput={userInput} colors={colors} isCorrect={isCorrectFeedback} level={level} progress={correctInLevel} combo={combo} />
            </div>

            <div className="w-full mt-auto"><Keypad onKeyPress={handleKeyPress} colors={colors} /></div>

            {showRevivePopup && (
              <div className="fixed inset-0 z-[9999] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fade-in pointer-events-auto">
                <div className="bg-white w-full max-w-xs p-8 rounded-[48px] shadow-2xl border-b-8 border-black/10 flex flex-col items-center text-center">
                  <span className="text-7xl mb-6 animate-bounce">📺</span>
                  <h3 className="text-2xl font-black mb-2" style={{ color: colors.primary }}>이대로 끝낼 건가요?</h3>
                  <p className="text-sm font-bold opacity-50 mb-8 leading-relaxed">광고를 보고 부활하면<br/><span className="text-green-500">+15초</span>를 더 드려요!</p>
                  <div className="w-full flex flex-col gap-3">
                    <button onClick={handleRevive} disabled={isWatchingAd} className={`w-full py-5 rounded-[24px] text-lg font-black text-white shadow-xl jelly-button flex items-center justify-center gap-3 transition-all ${isWatchingAd ? 'opacity-70 scale-95' : 'hover:scale-105 active:scale-95'}`} style={{ backgroundColor: colors.accent }}>
                      {isWatchingAd ? <span>⌛ 시청 중... ({adCountdown}초)</span> : <><span className="text-xl">📺</span> 광고 보고 부활</>}
                    </button>
                    {!isWatchingAd && <button onClick={finalizeGame} className="w-full py-4 rounded-[24px] text-lg font-black opacity-40 hover:opacity-100 hover:text-red-500 transition-all">❌ 그냥 결과 보기</button>}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {gameStatus === 'gameover' && !showRevivePopup && (
          <div className="flex-1 flex flex-col items-center justify-center w-full text-center gap-8 animate-fade-in">
            <div className="bg-white p-10 rounded-[48px] shadow-2xl w-full max-sm border-b-8 border-black/10 relative overflow-hidden">
              {isNewRecord && <div className="absolute top-6 -right-12 bg-yellow-400 text-white px-12 py-1 rotate-45 font-black text-xs shadow-md">NEW RECORD!</div>}
              <span className="text-7xl mb-6 block">🎮</span>
              <h2 className="text-4xl font-black mb-2" style={{ color: colors.primary }}>Game Over!</h2>
              <div className="flex flex-col gap-3 mt-8">
                <div className="flex justify-between items-center bg-gray-50 p-5 rounded-3xl">
                  <div className="flex flex-col items-start"><span className="font-bold opacity-40 text-[10px] uppercase">Score</span><span className="text-3xl font-black" style={{ color: isNewRecord ? colors.accent : colors.text }}>{score}</span></div>
                  {isNewRecord && <span className="text-2xl">✨</span>}
                </div>
                <div className="flex justify-between items-center bg-gray-50 p-5 rounded-3xl">
                   <div className="flex flex-col items-start"><span className="font-bold opacity-40 text-[10px] uppercase">Best</span><span className="text-xl font-black opacity-60">{highScore}</span></div>
                   <div className="flex flex-col items-end"><span className="font-bold opacity-40 text-[10px] uppercase">Level</span><span className="text-xl font-black">{level}</span></div>
                </div>
              </div>
              <button onClick={handleBack} className="w-full mt-10 py-6 rounded-[32px] text-2xl font-black text-white shadow-xl jelly-button" style={{ backgroundColor: colors.primary }}>다시 하기</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
