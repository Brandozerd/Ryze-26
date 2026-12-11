export type Question = {
  id: string;
  skill: string;
  trap: string;
  difficulty: number;
  passage?: string;
  stem: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  trapNote: string;
};

export type QualityStats = {
  generated: number;
  solvedBlind: number;
  ambiguous: number;
  wrongKey: number;
  passed: number;
  thrownOut: number;
};

export type Usage = {
  model: string;
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
  costUsd: number;
  ms: number;
};

export type PracticeResponse = {
  questions: Question[];
  stats: QualityStats;
  checked: boolean;
  offline: boolean;
  notice?: string;
  costUsd: number;
  ms: number;
  models: string[];
};
