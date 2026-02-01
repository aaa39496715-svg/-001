
import { ThemeType, ThemeColors } from './types';

export const THEMES: Record<ThemeType, ThemeColors> = {
  berry: {
    primary: '#FF85A1', // Bright Pink
    secondary: '#FFB3C1', // Light Pink
    background: '#FFF0F3', // Very Light Pink
    text: '#590D22', // Dark Maroon
    accent: '#FF4D6D',
  },
  mint: {
    primary: '#80ED99', // Mint Green
    secondary: '#C7F9CC', // Soft Lime
    background: '#F0FFF4', // Fresh Green White
    text: '#1B4332', // Deep Forest
    accent: '#57CC99',
  },
  lemon: {
    primary: '#FFD60A', // Lemon Yellow
    secondary: '#FFEA00', // Brighter Yellow
    background: '#FFFBE6', // Creamy Yellow
    text: '#432818', // Coffee Brown
    accent: '#FFC300',
  },
};
