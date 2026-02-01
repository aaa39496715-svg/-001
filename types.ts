export type ThemeType = 'berry' | 'mint' | 'lemon';
export type Difficulty = 'easy' | 'normal' | 'hard';
export type GameStatus = 'menu' | 'playing' | 'gameover';
export type Operator = '+' | '-' | '*' | '/';
export type QuestionPattern = 'result' | 'op1' | 'op2';

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent: string;
}

export interface Question {
  num1: number;
  num2: number;
  operator: Operator;
  answer: number;
  result: number;
  pattern: QuestionPattern;
}