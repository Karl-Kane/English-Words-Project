export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type AuthProvider = 'LOCAL' | 'GOOGLE';

export interface User {
  id: string;
  email: string;
  currentLevel: CefrLevel;
  provider: AuthProvider;
}

export interface Word {
  id: number;
  word: string;
  transcription: string;
  translation: string;
  level: CefrLevel;
  partOfSpeech: string | null;
}

export interface WordSetResponse {
  words: Word[];
  levelCompleted: boolean;
}

export interface LevelStat {
  level: CefrLevel;
  learned: number;
  total: number;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface ApiErrorBody {
  error: string;
  message?: string;
  issues?: Record<string, string[]>;
}
