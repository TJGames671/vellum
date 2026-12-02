export type ThemeMode = 'light' | 'dark' | 'system';
export type ResponseLength = 'concise' | 'balanced' | 'detailed';
export type ModelSourceMode = 'builtin' | 'external';
export type WorkspaceTab = 'chat' | 'model' | 'guide';

export const SCHEMA_LIMITS = {
  TITLE_MAX: 160,
  PREVIEW_MAX: 240,
  CONTENT_MAX: 24000,
  CORPUS_MAX: 50000,
  DIRECTIVE_MAX: 2000,
  INTERESTS_MAX: 20,
  INTEREST_ITEM_MAX: 60,
  LEARNED_TRAITS_MAX: 25,
  LEARNED_ITEM_MAX: 120,
  ADAPTED_FOR_MAX: 10,
} as const;

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  statusText?: string;
  timestamp: string;
  tokenCount: number;
  adaptedFor: string[];
  sourceMode: ModelSourceMode;
}

export interface ChatThread {
  id: string;
  title: string;
  preview: string;
  messageCount: number;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface UserPreferences {
  displayName: string;
  theme: ThemeMode;
  toneStyle: string;
  responseLength: ResponseLength;
  interests: string[];
  learnedTraits: string[];
  autoAdapt: boolean;
  systemDirective: string;
  customCorpus: string;
}

export interface ModelStatusResponse {
  stats: {
    modelName: string;
    vocabSize: number;
    corpusTokens: number;
    documentCount: number;
    bigramCount: number;
    trigramCount: number;
    lastTrainedAt: string;
  };
  corpusPreview: string;
  externalEndpoint: {
    configured: boolean;
    hostLabel: string | null;
  };
}

export interface LearnedKnowledgeEntryPayload {
  id: string;
  query: string;
  normalizedQuery: string;
  answer: string;
  keywords: string[];
  sources: string[];
  isTimeSensitive: boolean;
  learnedAt: string;
}

