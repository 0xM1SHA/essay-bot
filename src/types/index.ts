// src/types/index.ts
export interface User {
  id: number;
  telegramId: number;
  username: string | null;
  freeGenerationsUsed: number;
  totalGenerations: number;
  createdAt: Date;
}

export interface Essay {
  id: number;
  userId: number;
  essayType: string;
  sourceText: string | null;
  topic: string;
  worksUsed: string[];
  content: string;
  wordCount: number;
  isPaid: boolean;
  createdAt: Date;
}

export interface UserSession {
  userId: number;
  essayType: string | null;
  step: 'idle' | 'awaiting_text' | 'awaiting_topic' | 'awaiting_works' | 'generating';
  sourceText: string | null;
  topic: string | null;
  works: string[];
  updatedAt: Date;
}

export interface GenerateEssayParams {
  essayType: string;
  sourceText?: string | null;
  topic: string;
  works?: string[];
}

export interface GenerationResult {
  content: string;
  wordCount: number;
  retries: number;
}