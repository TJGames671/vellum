import {
  COUNTRY_CAPITALS,
  KNOWLEDGE_TOPICS,
  QUICK_FACTS,
  type KnowledgeTopic,
} from './knowledgeBase.ts';
import {
  EXTRA_COUNTRY_CAPITALS,
  EXTRA_KNOWLEDGE_TOPICS,
  EXTRA_QUICK_FACTS,
} from './extraKnowledge.ts';
import {
  DEEP_COUNTRY_CAPITALS,
  DEEP_KNOWLEDGE_TOPICS,
  DEEP_QUICK_FACTS,
  PERIODIC_ELEMENTS,
  WORLD_CURRENCIES,
} from './deepKnowledge.ts';
import { synthesizeCodeReply } from './codeSynthesizer.ts';
import { performWebSearch, type WebSearchResponse } from './webSearch.ts';
import { MindEngine, type MindThoughtContext } from './mindEngine.ts';
import { detectImageRequest, generatePicture } from './imageGenerator.ts';
import {
  LearnedKnowledgeStore,
  isTimeSensitiveQuery,
  type LearnedKnowledgeEntry,
} from './learnedKnowledge.ts';
import {
  detectExplicitTranslationRequest,
  detectLanguageScriptOrHint,
  extractRequestedReplyLanguage,
  getLanguageName,
  handleNativeSmallTalk,
  translateMarkdown,
  translateText,
} from './multilingual.ts';

const ALL_KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  ...KNOWLEDGE_TOPICS,
  ...EXTRA_KNOWLEDGE_TOPICS,
  ...DEEP_KNOWLEDGE_TOPICS,
];
const ALL_COUNTRY_CAPITALS: Record<string, string> = {
  ...COUNTRY_CAPITALS,
  ...EXTRA_COUNTRY_CAPITALS,
  ...DEEP_COUNTRY_CAPITALS,
};
const ALL_QUICK_FACTS = [...QUICK_FACTS, ...EXTRA_QUICK_FACTS, ...DEEP_QUICK_FACTS];

export type ResponseLength = 'concise' | 'balanced' | 'detailed';

export interface PersonalizationContext {
  displayName?: string;
  toneStyle: string;
  responseLength: ResponseLength;
  interests: string[];
  learnedTraits: string[];
  systemDirective: string;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface PastMemoryItem {
  threadTitle?: string;
  question: string;
  reply: string;
  timestamp?: string;
}

export interface ModelStats {
  modelName: string;
  vocabSize: number;
  corpusTokens: number;
  documentCount: number;
  bigramCount: number;
  trigramCount: number;
  lastTrainedAt: string;
}

export interface GenerationResult {
  text: string;
  tokenCount: number;
  adaptedFor: string[];
  topPredictions: Array<{ token: string; probability: number }>;
  webSearched?: boolean;
  imageGenerated?: boolean;
  learnedEntry?: LearnedKnowledgeEntry;
}

interface CorpusChunk {
  id: number;
  title: string;
  text: string;
  keywords: string[];
  tf: Map<string, number>;
}

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have',
  'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
  'can', 'may', 'might', 'this', 'that', 'these', 'those', 'it', 'its',
  'i', 'you', 'he', 'she', 'we', 'they', 'my', 'your', 'our', 'their',
  'me', 'him', 'her', 'us', 'them', 'what', 'which', 'who', 'whom',
  'when', 'where', 'why', 'how', 'as', 'from', 'into', 'about', 'so', 'u',
  'pls', 'please', 'give', 'tell', 'make', 'write', 'show',
]);

const CANONICAL_TYPO_TERMS = [
  'python', 'javascript', 'typescript', 'html', 'css', 'react', 'express', 'node',
  'sql', 'database', 'java', 'rust', 'golang', 'code', 'coding', 'program', 'programming',
  'function', 'script', 'algorithm', 'sort', 'sorting', 'fibonacci', 'palindrome',
  'reverse', 'calculator', 'factorial', 'prime', 'navbar', 'button', 'layout',
  'component', 'server', 'fetch', 'poem', 'haiku', 'email', 'story', 'joke', 'riddle',
  'summarize', 'summary', 'calculate', 'equation', 'percent', 'percentage',
  'fahrenheit', 'celsius', 'miles', 'kilometers', 'kilograms', 'pounds',
  'explain', 'compare', 'difference', 'remember', 'website', 'internet',
  'gravity', 'photosynthesis', 'electricity', 'transformer', 'attention', 'neural',
  'network', 'astronomy', 'black', 'hole', 'cooking', 'coffee', 'productivity',
  'procrastinate', 'procrastination', 'history', 'geography', 'capital', 'science',
  'physics', 'biology', 'quantum', 'git', 'github', 'security', 'authentication',
  'encryption', 'memory', 'interests', 'personality', 'hello', 'weather', 'recursion',
  'loops', 'what', 'where', 'when', 'which', 'about', 'because', 'please', 'thanks',
  'tired', 'bored', 'stressed', 'sleep', 'planet', 'planets', 'caffeine', 'compound',
  'interest', 'climate', 'password', 'guessing', 'search', 'latest', 'google',
  'forecast', 'version', 'release', 'features', 'current', 'recent', 'online',
  'stoicism', 'existentialism', 'philosophy', 'psychology', 'economics', 'inflation',
  'probability', 'statistics', 'thermodynamics', 'entropy', 'evolution', 'vaccines',
  'relativity', 'cosmology', 'renaissance', 'typography', 'nutrition', 'hypertrophy',
  'calculus', 'derivative', 'integral', 'logarithm', 'microbiome', 'antibiotics',
  'aerodynamics', 'architecture', 'linguistics', 'photography', 'fermentation',
  'cybersecurity', 'kubernetes', 'concurrency', 'blockchain', 'cryptography',
  'constitution', 'democracy', 'enlightenment', 'choreography', 'cinematography',
  'neurotransmitter', 'biodiversity', 'supernova', 'exoplanet', 'wavelength',
  'currency', 'currencies', 'element', 'elements', 'tungsten', 'factorial',
];

const KNOWN_VALID_WORDS = new Set([
  'good', 'bad', 'great', 'nice', 'cool', 'fine', 'well', 'best', 'better', 'worst',
  'book', 'food', 'look', 'cook', 'took', 'room', 'work', 'word', 'world', 'life',
  'time', 'year', 'week', 'days', 'home', 'page', 'site', 'link', 'text', 'file',
  'line', 'list', 'dict', 'loop', 'test', 'play', 'game', 'song', 'news', 'plan',
  'idea', 'team', 'user', 'name', 'data', 'type', 'form', 'dark', 'light', 'blue',
  'warm', 'fast', 'slow', 'hard', 'easy', 'real', 'long', 'high', 'deep', 'full',
  'open', 'free', 'read', 'save', 'send', 'edit', 'view', 'find', 'keep', 'move',
  'step', 'part', 'kind', 'fact', 'rule', 'goal', 'tool', 'wait', 'live', 'love',
  'hate', 'like', 'hope', 'wish', 'talk', 'chat', 'seem', 'mean', 'call', 'turn',
  'come', 'take', 'made', 'used', 'done', 'also', 'even', 'only', 'just', 'very',
  'much', 'more', 'most', 'some', 'many', 'each', 'both', 'next', 'last', 'back',
  'here', 'then', 'than', 'need', 'want', 'know', 'feel', 'help', 'math', 'letter',
  'letters', 'alphabet', 'consonant', 'vowel', 'number', 'numbers', 'string', 'array',
  'object', 'class', 'method', 'value', 'error', 'debug', 'write', 'build', 'create',
  'design', 'style', 'color', 'score', 'count', 'check', 'enter', 'order', 'table',
  'model', 'train', 'human', 'ocean', 'river', 'mount', 'audio', 'video', 'image',
  'photo', 'phone', 'paper', 'novel', 'essay', 'notes', 'guide', 'teach', 'solve',
  'parse', 'query', 'index', 'route', 'state', 'props', 'event', 'async', 'await',
  'token', 'cache', 'cloud', 'linux', 'shell', 'stage', 'clean', 'clear', 'close',
  'small', 'large', 'short', 'plain', 'exact', 'equal', 'minus', 'times', 'plus',
  'ratio', 'scale', 'speed', 'power', 'force', 'orbit', 'solar', 'sound', 'waves',
  'atoms', 'cells', 'plant', 'genes', 'blood', 'brain', 'heart', 'focus', 'habit',
  'break', 'lunch', 'pasta', 'salad', 'bread', 'fruit', 'sugar', 'spice', 'lemon',
  'onion', 'sauce', 'sweet', 'salty', 'fresh', 'roast', 'green', 'white', 'brown',
  'young', 'older', 'early', 'later', 'month', 'hours', 'house', 'store', 'money',
  'price', 'worth', 'share', 'cause', 'sense', 'point', 'place', 'thing', 'party',
  'group', 'child', 'woman', 'voice', 'rust', 'java', 'ruby', 'bash', 'dart', 'perl',
  'swift', 'kotlin', 'scala', 'dogs', 'cats', 'bird', 'tree', 'cars', 'star', 'moon',
  'rain', 'wind', 'fire', 'gold', 'iron', 'rock', 'sand', 'snow', 'milk', 'rice',
  'meat', 'eggs', 'cake', 'soup', 'beer', 'wine', 'tea', 'city', 'town', 'road',
  'ship', 'boat', 'card', 'cash', 'bank', 'shop', 'sell', 'cost', 'paid', 'safe',
  'risk', 'mind', 'body', 'hand', 'head', 'face', 'eyes', 'ears', 'hair', 'skin',
  'bone', 'sleep', 'dream', 'learn', 'study', 'think', 'speak', 'happy', 'sorry',
  'maybe', 'today', 'night', 'water', 'earth', 'space', 'music', 'movie', 'start',
  'first', 'other', 'every', 'still', 'while', 'under', 'above', 'after', 'before',
  'again', 'never', 'often', 'really', 'always', 'pretty', 'little', 'simple',
  'modern', 'quick', 'smart', 'wrong', 'right', 'tone', 'style', 'human', 'feel',
  'bored', 'tired', 'stuck', 'funny', 'guess', 'stuff', 'things', 'sounds',
  'simpler', 'simplest', 'simple', 'example', 'examples', 'another', 'deeper',
  'shorter', 'longer', 'details', 'detail', 'easier', 'plain', 'compare', 'versus',
  'search', 'latest', 'feature', 'features', 'update', 'updates', 'version',
  'current', 'recent', 'online', 'google', 'forecast', 'winner', 'result', 'results',
  'release', 'status', 'stocks', 'market', 'sports', 'people', 'person', 'famous',
  'earlier', 'previous', 'previously', 'past', 'question', 'questions', 'reply',
  'replies', 'answer', 'answers', 'asked', 'said', 'told', 'recap', 'summarize',
  'currency', 'currencies', 'element', 'elements', 'hydrogen', 'helium', 'lithium',
  'carbon', 'nitrogen', 'oxygen', 'fluorine', 'neon', 'sodium', 'magnesium',
  'aluminum', 'silicon', 'phosphorus', 'sulfur', 'chlorine', 'argon', 'potassium',
  'calcium', 'titanium', 'chromium', 'cobalt', 'nickel', 'copper', 'zinc', 'bromine',
  'krypton', 'silver', 'iodine', 'xenon', 'tungsten', 'platinum', 'mercury', 'lead',
  'radium', 'uranium', 'chess', 'aperture', 'shutter', 'exposure', 'triangle',
  'gradient', 'descent', 'factorial', 'modulo', 'inches', 'gallons', 'liters',
  'switzerland', 'bhutan', 'japan', 'china', 'india', 'canada', 'brazil', 'mexico',
  'repeat', 'remember', 'forgot', 'chat', 'chats', 'history', 'conversation',
  'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'periodic', 'noble', 'gases', 'alkali', 'alkaline', 'halogen', 'halogens',
  'metalloid', 'metalloids', 'transition', 'actinide', 'nonmetal', 'nonmetals',
  'continent', 'continents', 'oceans', 'planets', 'fruits', 'vegetables', 'animals', 'breeds',
  'news', 'headlines', 'breaking', 'trending', 'president', 'ceo', 'nvidia', 'crispr',
]);

export const DEFAULT_TRAINING_CORPUS = ALL_KNOWLEDGE_TOPICS.map(
  (t) => `## ${t.title}\n${t.coreIdea} ${t.howItWorks}\n\n${t.everydayAnalogy} ${t.example}`
).join('\n\n');

function tokenize(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split(/(\s+|[.,!?;:()"'`\[\]{}])/g)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function hashText(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pickFresh<T extends string>(options: T[], seed: number, recentAssistantText: string): T {
  const recentLower = recentAssistantText.toLowerCase();
  const unseen = options.filter((opt) => {
    const snippet = opt.toLowerCase().slice(0, 28);
    return snippet.length < 6 || !recentLower.includes(snippet);
  });
  const pool = unseen.length > 0 ? unseen : options;
  return pool[seed % pool.length];
}

function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 99;

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }
  return dp[m][n];
}

function formatBigIntWithCommas(val: bigint): string {
  const s = val.toString();
  const neg = s.startsWith('-');
  const digits = neg ? s.slice(1) : s;
  const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return neg ? `-${formatted}` : formatted;
}

function evaluateMathExpression(rawExpr: string): { formatted: string; raw: string; normalizedExpr: string } | null {
  const expr = rawExpr
    .replace(/,/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/\btimes\b|\bmultiplied by\b/gi, '*')
    .replace(/\bdivided by\b|\bover\b/gi, '/')
    .replace(/\bplus\b/gi, '+')
    .replace(/\bminus\b/gi, '-')
    .replace(/(\d|\))\s*[xX]\s*(?=\d|\()/g, '$1 * ')
    .replace(/\^/g, '**')
    .trim();

  if (!/^[0-9+\-*/().\s]+$/.test(expr)) return null;
  if (!/[0-9]/.test(expr)) return null;
  if (!/[+\-*/]/.test(expr)) return null;

  const isIntegerOnly = !expr.includes('.');
  if (isIntegerOnly) {
    try {
      const bigIntExpr = expr.replace(/\b\d+\b/g, (num) => `${num}n`);
      const fn = new Function(`"use strict"; return (${bigIntExpr});`);
      const result = fn();
      if (typeof result === 'bigint') {
        return {
          formatted: formatBigIntWithCommas(result),
          raw: result.toString(),
          normalizedExpr: expr.replace(/\*\*/g, '^').replace(/\*/g, '×'),
        };
      }
    } catch {
      // Fallback to floating-point math
    }
  }

  try {
    const fn = new Function(`"use strict"; return (${expr});`);
    const result = fn();
    if (typeof result === 'number' && Number.isFinite(result)) {
      const rounded = Math.round(result * 1_000_000) / 1_000_000;
      return {
        formatted: rounded.toLocaleString('en-US', { maximumFractionDigits: 6 }),
        raw: String(rounded),
        normalizedExpr: expr.replace(/\*\*/g, '^').replace(/\*/g, '×'),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export class CustomLanguageEngine {
  private modelName = 'Vellum';
  private corpusText = DEFAULT_TRAINING_CORPUS;
  private chunks: CorpusChunk[] = [];
  private vocab = new Set<string>();
  private spellDictionary = new Set<string>(CANONICAL_TYPO_TERMS);
  private unigrams = new Map<string, number>();
  private bigrams = new Map<string, Map<string, number>>();
  private trigrams = new Map<string, Map<string, number>>();
  private idf = new Map<string, number>();
  private totalTokens = 0;
  private lastTrainedAt = new Date().toISOString();
  private learnedNotes = new Map<string, string>();
  private hasCustomTrainedCorpus = false;
  private pastQaArchive: PastMemoryItem[] = [];
  private mind = new MindEngine();
  private knowledgeStore = new LearnedKnowledgeStore();
  private ingestedKnowledgeIds = new Set<string>();

  constructor() {
    this.train(DEFAULT_TRAINING_CORPUS, this.modelName, false);
    for (const entry of this.knowledgeStore.getAllEntries(500)) {
      this.ingestLearnedEntry(entry);
    }
  }

  private recordTurn(question: string, reply: string): void {
    const cleanQ = question.trim();
    const cleanR = reply.trim();
    if (!cleanQ || !cleanR) return;
    // Avoid recording meta recall prompts endlessly
    if (/^(?:what did i (?:just )?ask|what was my last question|what did you (?:just )?say)/i.test(cleanQ)) {
      return;
    }
    const duplicate = this.pastQaArchive.some(
      (item) => item.question.toLowerCase() === cleanQ.toLowerCase() && item.reply === cleanR
    );
    if (!duplicate) {
      this.pastQaArchive.push({
        question: cleanQ.slice(0, 600),
        reply: cleanR.slice(0, 2000),
        timestamp: new Date().toISOString(),
      });
      if (this.pastQaArchive.length > 100) {
        this.pastQaArchive.shift();
      }
    }
  }

  private buildQaPairsFromMessages(messages: ChatTurn[]): PastMemoryItem[] {
    const pairs: PastMemoryItem[] = [];
    // Exclude the trailing user message currently being answered
    const prior = messages.slice(0, -1);
    for (let i = 0; i < prior.length; i++) {
      if (prior[i].role === 'user') {
        const nextAssistant = prior[i + 1]?.role === 'assistant' ? prior[i + 1].content : '';
        pairs.push({
          question: prior[i].content,
          reply: nextAssistant,
        });
      }
    }
    return pairs;
  }

  private handlePastRecall(
    query: string,
    messages: ChatTurn[],
    externalPastMemories: PastMemoryItem[],
    seed: number,
    recentAssistantText: string
  ): string | null {
    const lower = query.toLowerCase().trim();
    const currentPairs = this.buildQaPairsFromMessages(messages);

    // Combine external cross-thread memories + server archive + current thread turns (deduplicated)
    const combinedPairs: PastMemoryItem[] = [];
    const seenKeys = new Set<string>();
    const addPair = (p: PastMemoryItem) => {
      const q = p.question.trim();
      if (!q) return;
      const key = `${q.toLowerCase().slice(0, 80)}|${p.reply.trim().slice(0, 80)}`;
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      combinedPairs.push(p);
    };

    externalPastMemories.forEach(addPair);
    this.pastQaArchive.forEach(addPair);
    currentPairs.forEach(addPair);

    // 1. Topic-specific recall: "what did you say about X?" / "what did I ask about X?" / "remember when we talked about X?"
    const topicRecallMatch = lower.match(
      /(?:what did (?:i|we|you) (?:ask|say|talk|discuss|reply|tell me)|remember (?:when )?(?:i asked|we talked|we discussed)|find (?:our )?(?:earlier |past )?(?:chat|question|reply|answer))\s+(?:about|on|for|regarding)\s+(.+)/i
    );
    if (topicRecallMatch) {
      const topicQuery = topicRecallMatch[1].replace(/\?+$/, '').trim();
      const keywords = normalizeWords(topicQuery);
      if (combinedPairs.length === 0) {
        return `I don't have any past conversations saved about **${topicQuery}** yet.`;
      }

      const scored = combinedPairs
        .map((pair) => {
          const haystack = `${pair.threadTitle ?? ''} ${pair.question} ${pair.reply}`.toLowerCase();
          let score = 0;
          for (const kw of keywords) {
            if (pair.question.toLowerCase().includes(kw)) score += 2.5;
            else if (haystack.includes(kw)) score += 1.2;
          }
          return { pair, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score);

      if (scored.length === 0) {
        return `I checked your earlier questions and replies, and I don't see anything about **${topicQuery}** yet.`;
      }

      const best = scored[0].pair;
      const snippet = best.reply
        ? `${best.reply.slice(0, 380)}${best.reply.length > 380 ? '...' : ''}`
        : '(no saved reply)';
      return `Here's what I found from earlier:\n\n- **You asked**: "${best.question}"\n- **I replied**: ${snippet}`;
    }

    const isMetaRecallQuestion = (q: string) =>
      /^(?:what did i (?:just )?ask|what was my (?:last|previous|first) question|what did you (?:just )?say|what was your (?:last|previous) (?:reply|answer)|what were my past questions|what are my past questions)/i.test(
        q.trim()
      );

    // 2. "What did I just ask?" / "What was my last question?"
    if (
      /\b(what did i (?:just )?ask(?!\s+(?:about|on|for|regarding)\b)|what was my (?:last|previous) question|my last question|what did i ask before)\b/i.test(
        lower
      )
    ) {
      const nonMetaCurrent = currentPairs.filter((p) => !isMetaRecallQuestion(p.question));
      const nonMetaCombined = combinedPairs.filter((p) => !isMetaRecallQuestion(p.question));
      const target =
        nonMetaCurrent[nonMetaCurrent.length - 1] ??
        nonMetaCombined[nonMetaCombined.length - 1];
      if (!target) {
        return `This is actually the first question in our conversation so far! Ask me anything and I'll keep track of it as we go.`;
      }
      const replyPreview = target.reply
        ? `\n\nMy reply started with: *"${target.reply.split('\n')[0].slice(0, 180)}${target.reply.length > 180 ? '...' : ''}"*`
        : '';
      return `Right before this, you asked: **"${target.question}"**${replyPreview}`;
    }

    // 3. "What was my first question?"
    if (/\b(what was my first question|what did i ask first|first thing i asked)\b/i.test(lower)) {
      const first = currentPairs[0] ?? combinedPairs[0];
      if (!first) {
        return `You haven't asked a previous question yet—this is the start of our chat!`;
      }
      return `The first question I have saved from you is: **"${first.question}"**`;
    }

    // 4. "What did you just say?" / "What was your last reply?" / "Repeat your last answer"
    if (
      /\b(what did you (?:just )?say(?!\s+(?:about|on|for|regarding)\b)|what was your (?:last|previous) (?:reply|answer|response)|repeat your (?:last )?(?:reply|answer|response))\b/i.test(
        lower
      )
    ) {
      const nonMetaCurrent = currentPairs.filter((p) => !isMetaRecallQuestion(p.question));
      const nonMetaCombined = combinedPairs.filter((p) => !isMetaRecallQuestion(p.question));
      const lastWithReply =
        [...nonMetaCurrent].reverse().find((p) => p.reply.trim().length > 0) ??
        [...nonMetaCombined].reverse().find((p) => p.reply.trim().length > 0);
      if (!lastWithReply) {
        return `I haven't replied to an earlier question in this chat yet!`;
      }
      return `In response to *"${lastWithReply.question}"*, here's what I said:\n\n${lastWithReply.reply}`;
    }

    // 5. General recap: "what did I ask earlier?" / "what did we talk about?" / "summarize our chat" / "past questions"
    if (
      /\b(what did i ask|what questions (?:did i|have i) ask|my past questions|previous questions|past replies|what did we talk about|what have we talked about|what did we discuss|summarize (?:our|this) (?:chat|conversation)|recap (?:our|this) (?:chat|conversation)|chat history)\b/i.test(
        lower
      )
    ) {
      const substantive = combinedPairs.filter((p) => !isMetaRecallQuestion(p.question));
      if (substantive.length === 0) {
        return pickFresh(
          [
            `We're right at the start—you haven't asked any earlier questions yet!`,
            `Nothing in your question history yet for this session. Once we go back and forth a bit, I can recap any of our past questions and replies anytime.`,
          ],
          seed,
          recentAssistantText
        );
      }

      const recent = substantive.slice(-6).reverse();
      const lines = recent.map((p, idx) => {
        const cleanReply = p.reply.replace(/\s+/g, ' ').trim();
        const shortReply = cleanReply
          ? ` — *Reply:* ${cleanReply.slice(0, 110)}${cleanReply.length > 110 ? '...' : ''}`
          : '';
        return `${idx + 1}. **${p.question}**${shortReply}`;
      });

      return [
        `Here are the most recent questions and replies I remember from you:`,
        '',
        ...lines,
        '',
        `Ask me about any specific topic if you want the full earlier reply!`,
      ].join('\n');
    }

    return null;
  }

  public train(rawCorpus: string, customName?: string, markCustom = true): ModelStats {
    const cleanCorpus = rawCorpus.trim() || DEFAULT_TRAINING_CORPUS;
    this.corpusText = cleanCorpus;
    if (markCustom && cleanCorpus !== DEFAULT_TRAINING_CORPUS) {
      this.hasCustomTrainedCorpus = true;
    }
    if (customName && customName.trim().length > 0) {
      this.modelName = customName.trim().slice(0, 64);
    }

    this.chunks = [];
    this.vocab.clear();
    this.unigrams.clear();
    this.bigrams.clear();
    this.trigrams.clear();
    this.idf.clear();
    this.totalTokens = 0;
    this.spellDictionary = new Set<string>(CANONICAL_TYPO_TERMS);

    const rawSections = cleanCorpus
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const docFreq = new Map<string, number>();

    rawSections.forEach((section, index) => {
      const lines = section.split('\n');
      const firstLine = lines[0] ?? '';
      const hasHeading = firstLine.startsWith('#');
      const title = hasHeading
        ? firstLine.replace(/^#+\s*/, '').trim()
        : `Topic ${index + 1}`;
      const body = hasHeading ? lines.slice(1).join('\n').trim() || title : section;

      const words = normalizeWords(`${title} ${body}`);
      const tf = new Map<string, number>();
      const seenInDoc = new Set<string>();

      for (const word of words) {
        tf.set(word, (tf.get(word) ?? 0) + 1);
        if (!seenInDoc.has(word)) {
          seenInDoc.add(word);
          docFreq.set(word, (docFreq.get(word) ?? 0) + 1);
        }
      }

      this.chunks.push({
        id: index,
        title,
        text: body,
        keywords: Array.from(seenInDoc),
        tf,
      });

      this.ingestSequence(body);
    });

    const nDocs = Math.max(this.chunks.length, 1);
    for (const [term, df] of docFreq.entries()) {
      this.idf.set(term, Math.log((nDocs + 1) / (df + 1)) + 1);
    }

    this.lastTrainedAt = new Date().toISOString();
    return this.getStats();
  }

  private correctTypos(text: string): { corrected: string; corrections: Array<[string, string]> } {
    if (detectLanguageScriptOrHint(text) !== 'en' || /[^\x00-\x7F]/.test(text)) {
      return { corrected: text, corrections: [] };
    }
    const corrections: Array<[string, string]> = [];
    const tokens = text.split(/(\s+|[.,!?;:()"'`\[\]{}])/g);

    const fixed = tokens.map((tok) => {
      const lower = tok.toLowerCase();
      const singular = lower.endsWith('s') && lower.length > 4 ? lower.slice(0, -1) : '';
      const esSingular = lower.endsWith('es') && lower.length > 5 ? lower.slice(0, -2) : '';
      if (
        lower.length < 4 ||
        !/^[a-z]+$/.test(lower) ||
        STOP_WORDS.has(lower) ||
        KNOWN_VALID_WORDS.has(lower) ||
        (singular && (KNOWN_VALID_WORDS.has(singular) || this.spellDictionary.has(singular))) ||
        (esSingular && (KNOWN_VALID_WORDS.has(esSingular) || this.spellDictionary.has(esSingular))) ||
        this.spellDictionary.has(lower)
      ) {
        return tok;
      }

      const maxDist = lower.length <= 5 ? 1 : 2;
      let bestMatch: string | null = null;
      let bestDist = maxDist + 1;

      for (const candidate of this.spellDictionary) {
        if (Math.abs(candidate.length - lower.length) > maxDist) continue;
        if (lower.length === 4 && candidate[0] !== lower[0]) continue;

        const dist = damerauLevenshtein(lower, candidate);
        // Require same starting letter when edit distance is > 1 to avoid cross-word hallucinations
        if (dist > 1 && candidate[0] !== lower[0]) continue;
        if (dist <= maxDist) {
          const sameFirst = candidate[0] === lower[0];
          if (
            dist < bestDist ||
            (dist === bestDist && sameFirst && bestMatch !== null && bestMatch[0] !== lower[0])
          ) {
            bestDist = dist;
            bestMatch = candidate;
          }
        }
      }

      if (bestMatch && bestMatch !== lower) {
        corrections.push([tok, bestMatch]);
        return bestMatch;
      }
      return tok;
    });

    return { corrected: fixed.join(''), corrections };
  }

  private ingestSequence(text: string): void {
    const seqTokens = tokenize(text);
    for (let i = 0; i < seqTokens.length; i++) {
      const t0 = seqTokens[i];
      this.vocab.add(t0);
      this.unigrams.set(t0, (this.unigrams.get(t0) ?? 0) + 1);
      this.totalTokens += 1;

      if (i + 1 < seqTokens.length) {
        const t1 = seqTokens[i + 1];
        let nextMap = this.bigrams.get(t0);
        if (!nextMap) {
          nextMap = new Map<string, number>();
          this.bigrams.set(t0, nextMap);
        }
        nextMap.set(t1, (nextMap.get(t1) ?? 0) + 1);
      }

      if (i + 2 < seqTokens.length) {
        const t1 = seqTokens[i + 1];
        const t2 = seqTokens[i + 2];
        const key = `${t0} ${t1}`;
        let triMap = this.trigrams.get(key);
        if (!triMap) {
          triMap = new Map<string, number>();
          this.trigrams.set(key, triMap);
        }
        triMap.set(t2, (triMap.get(t2) ?? 0) + 1);
      }
    }
  }

  public learnFromInteraction(userMessage: string): string | null {
    const trimmed = userMessage.trim();
    if (!trimmed) return null;

    this.ingestSequence(trimmed);

    const rememberMatch = trimmed.match(/^(?:please\s+)?remember\s+(?:that\s+)?(.+)/i);
    if (rememberMatch) {
      const fact = rememberMatch[1].trim().replace(/[.]+$/, '');
      const key = normalizeWords(fact).slice(0, 3).join(' ') || 'note';
      this.learnedNotes.set(key, fact);
      this.addLearnedChunk(`Note: ${key}`, fact);
      return fact;
    }

    const defineMatch = trimmed.match(/^([a-zA-Z0-9\s_-]{2,40})\s+(?:means|is defined as|stands for)\s+(.+)/i);
    if (defineMatch && !/^(what|who|how|why|when|where)\b/i.test(defineMatch[1])) {
      const term = defineMatch[1].trim();
      const meaning = defineMatch[2].trim();
      this.learnedNotes.set(term.toLowerCase(), `${term} means ${meaning}`);
      this.addLearnedChunk(term, `${term} means ${meaning}`);
      return `${term}: ${meaning}`;
    }

    const prefMatch = trimmed.match(
      /\b(?:i love|i like|my favorite|i prefer|i'm building|i am building|i work on|my name is)\s+([^.!?\n]{2,80})/i
    );
    if (prefMatch) {
      const detail = prefMatch[0].trim();
      const key = normalizeWords(prefMatch[1]).slice(0, 2).join(' ') || 'preference';
      this.learnedNotes.set(key, detail);
      return detail;
    }

    this.lastTrainedAt = new Date().toISOString();
    return null;
  }

  private addLearnedChunk(title: string, body: string): void {
    const words = normalizeWords(`${title} ${body}`);
    const tf = new Map<string, number>();
    const seen = new Set<string>();
    for (const w of words) {
      tf.set(w, (tf.get(w) ?? 0) + 1);
      seen.add(w);
    }
    this.chunks.push({
      id: this.chunks.length,
      title,
      text: body,
      keywords: Array.from(seen),
      tf,
    });
  }

  private ingestLearnedEntry(entry: LearnedKnowledgeEntry): void {
    if (this.ingestedKnowledgeIds.has(entry.id)) return;
    this.ingestedKnowledgeIds.add(entry.id);
    this.ingestSequence(`${entry.query} ${entry.answer}`);
    this.addLearnedChunk(`Learned: ${entry.query}`, entry.answer);
    this.lastTrainedAt = new Date().toISOString();
  }

  public getLearnedKnowledge(limit = 100): LearnedKnowledgeEntry[] {
    return this.knowledgeStore.getAllEntries(limit);
  }

  public getLearnedKnowledgeCount(): number {
    return this.knowledgeStore.getCount();
  }

  public syncLearnedKnowledge(rawEntries: unknown[]): number {
    const added = this.knowledgeStore.mergeExternalEntries(rawEntries);
    for (const entry of added) {
      this.ingestLearnedEntry(entry);
    }
    return added.length;
  }

  public getCorpus(): string {
    return this.corpusText;
  }

  public getStats(): ModelStats {
    return {
      modelName: this.modelName,
      vocabSize: this.vocab.size,
      corpusTokens: this.totalTokens,
      documentCount: this.chunks.length,
      bigramCount: this.bigrams.size,
      trigramCount: this.trigrams.size,
      lastTrainedAt: this.lastTrainedAt,
    };
  }

  public predictNextTokens(
    seedText: string,
    temperature = 0.7,
    limit = 5
  ): Array<{ token: string; probability: number }> {
    const tokens = tokenize(seedText);
    let candidateMap: Map<string, number> | undefined;

    if (tokens.length >= 2) {
      const key = `${tokens[tokens.length - 2]} ${tokens[tokens.length - 1]}`;
      candidateMap = this.trigrams.get(key);
    }
    if (!candidateMap && tokens.length >= 1) {
      candidateMap = this.bigrams.get(tokens[tokens.length - 1]);
    }
    if (!candidateMap) {
      candidateMap = this.unigrams;
    }

    const temp = Math.max(0.15, Math.min(temperature, 1.5));
    const entries = Array.from(candidateMap.entries());
    const scored = entries.map(([token, count]) => ({
      token,
      weight: Math.pow(count, 1 / temp),
    }));
    const sum = scored.reduce((acc, item) => acc + item.weight, 0) || 1;

    return scored
      .sort((a, b) => b.weight - a.weight)
      .slice(0, limit)
      .map((item) => ({
        token: item.token,
        probability: Number((item.weight / sum).toFixed(3)),
      }));
  }

  private isListOrEnumQuery(queryLower: string): boolean {
    return (
      /^(?:please\s+|can you\s+|could you\s+|would you\s+)?(?:list|name|enumerate|give me|tell me|show me|mention|provide|what are)\s+(?:me\s+)?(?:the\s+)?(?:top\s+|first\s+|last\s+|some\s+|a few\s+|any\s+|all\s+|another\s+|\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty)\b/i.test(
        queryLower
      ) ||
      /\b(?:list|name|give me|show me|examples of)\s+(?:a few|some|all|another|\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+[a-z]/i.test(
        queryLower
      )
    );
  }

  private rankKnowledgeTopics(query: string): Array<{ topic: KnowledgeTopic; score: number }> {
    const words = normalizeWords(query);
    if (words.length === 0) return [];
    const wordSet = new Set(words);
    const queryLower = query.toLowerCase().trim();

    // Do not hijack explicit list / enumeration prompts with prose topic essays
    if (this.isListOrEnumQuery(queryLower)) {
      return [];
    }

    const isSpecificFactualEntityQuery =
      /\b(who is|who was|when did|when was|where is|where are|how many|which country|who won|population of|capital of)\b/i.test(
        queryLower
      );

    const scored = ALL_KNOWLEDGE_TOPICS.map((topic) => {
      let aliasScore = 0;
      let hasPhraseMatch = false;

      for (const alias of topic.aliases) {
        if (alias.includes(' ')) {
          if (queryLower.includes(alias)) {
            aliasScore += 6.0;
            hasPhraseMatch = true;
          }
        } else if (wordSet.has(alias)) {
          aliasScore += 3.5;
        }
      }

      if (aliasScore === 0) {
        return { topic, score: 0 };
      }

      // Guard specific factual lookup questions from being hijacked by a lone single-word alias
      if (isSpecificFactualEntityQuery && !hasPhraseMatch) {
        return { topic, score: 0 };
      }

      // Small tie-breaker for title-word overlap only after an alias already matched
      let titleBonus = 0;
      const titleWords = new Set(normalizeWords(topic.title));
      for (const w of wordSet) {
        if (titleWords.has(w)) titleBonus += 0.4;
      }

      return { topic, score: aliasScore + titleBonus };
    });

    return scored
      .filter((item) => item.score >= 3.5)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }

  private rankChunks(query: string): Array<{ chunk: CorpusChunk; score: number }> {
    const queryWords = normalizeWords(query);
    if (queryWords.length === 0) return [];
    const querySet = new Set(queryWords);

    const scored = this.chunks.map((chunk) => {
      let score = 0;
      const titleLower = chunk.title.toLowerCase();
      for (const word of querySet) {
        const tf = chunk.tf.get(word) ?? 0;
        if (tf > 0) {
          const weight = this.idf.get(word) ?? 1;
          score += tf * weight * (titleLower.includes(word) ? 2.4 : 1.0);
        }
      }
      return { chunk, score };
    });

    return scored
      .filter((item) => item.score > 2.2)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }

  private composeHumanTopicReply(
    topic: KnowledgeTopic,
    query: string,
    personalization: PersonalizationContext,
    seed: number,
    recentAssistantText: string,
    isFollowUp: boolean
  ): string {
    const lower = query.toLowerCase();
    const isSimple = /\b(simple|simpler|simply|eli5|like i'm 5|like im 5|kids|beginner|plain english|dummy)\b/i.test(lower);
    const asksWhy = /\bwhy\b/i.test(lower);
    const asksHow = /\bhow\b/i.test(lower);
    const asksExample = /\b(example|for instance|analog|analogy)\b/i.test(lower);
    const isConcise = personalization.responseLength === 'concise';
    const isDetailed = personalization.responseLength === 'detailed';
    const isSocratic = personalization.toneStyle.includes('Socratic');
    const isDirect = personalization.toneStyle.includes('Analytical');

    const parts: string[] = [];

    // Follow-up mode: avoid repeating coreIdea if it was likely already said; give a fresh angle!
    if (isFollowUp) {
      if (isSimple) {
        parts.push(
          pickFresh(
            [
              `Put simply, ${topic.everydayAnalogy.charAt(0).toLowerCase()}${topic.everydayAnalogy.slice(1)}`,
              `The easiest way to picture it is this: ${topic.everydayAnalogy}`,
            ],
            seed,
            recentAssistantText
          )
        );
        return parts.join('\n\n');
      }

      if (asksExample) {
        if (!recentAssistantText.includes(topic.example.slice(0, 30))) {
          parts.push(topic.example);
        } else if (!recentAssistantText.includes(topic.everydayAnalogy.slice(0, 30))) {
          parts.push(topic.everydayAnalogy);
        }
        if (!isConcise && !recentAssistantText.includes(topic.practicalTip.slice(0, 30))) {
          parts.push(topic.practicalTip);
        }
        if (parts.length > 0) return parts.join('\n\n');
      }

      // Give the part not yet shown in recentAssistantText
      if (!recentAssistantText.includes(topic.everydayAnalogy.slice(0, 30))) {
        parts.push(topic.everydayAnalogy);
      }
      if (!recentAssistantText.includes(topic.example.slice(0, 30))) {
        parts.push(topic.example);
      }
      if (parts.length === 0) {
        parts.push(topic.practicalTip);
      }
      return parts.join('\n\n');
    }

    // Conversational lead-in (never robotic textbook headings)
    if (isSimple) {
      parts.push(
        pickFresh(
          [
            `Think of it this way: ${topic.everydayAnalogy}`,
            `Here’s the simplest way to picture it—${topic.everydayAnalogy.charAt(0).toLowerCase()}${topic.everydayAnalogy.slice(1)}`,
          ],
          seed,
          recentAssistantText
        )
      );
      if (!isConcise) {
        parts.push(topic.coreIdea);
      }
    } else if (asksWhy) {
      const lead = isDirect
        ? topic.coreIdea
        : pickFresh(
            [
              topic.coreIdea,
              `Good question. ${topic.coreIdea}`,
              `It comes down to this: ${topic.coreIdea.charAt(0).toLowerCase()}${topic.coreIdea.slice(1)}`,
            ],
            seed,
            recentAssistantText
          );
      parts.push(lead);
      if (!isConcise) {
        parts.push(topic.howItWorks);
        if (isDetailed) {
          parts.push(topic.everydayAnalogy);
          parts.push(topic.example);
        } else if (seed % 2 === 0) {
          parts.push(topic.example);
        } else {
          parts.push(topic.everydayAnalogy);
        }
      }
    } else if (asksHow) {
      parts.push(topic.coreIdea);
      if (!isConcise) {
        parts.push(topic.howItWorks);
        parts.push(isDetailed ? `${topic.everydayAnalogy}\n\n${topic.example}` : topic.example);
      }
    } else if (asksExample) {
      parts.push(topic.example);
      if (!isConcise) parts.push(topic.everydayAnalogy);
    } else {
      parts.push(topic.coreIdea);
      if (!isConcise) {
        parts.push(topic.howItWorks);
        if (isDetailed) {
          parts.push(topic.everydayAnalogy);
          parts.push(topic.example);
          parts.push(topic.practicalTip);
        } else {
          parts.push(seed % 2 === 0 ? topic.example : topic.everydayAnalogy);
        }
      }
    }

    if (!isFollowUp) {
      this.mind.noteTheme(topic.title);
      const connectionHint = !isConcise ? this.mind.getCrossTopicHint(topic.title) : null;
      if (connectionHint) {
        parts.push(connectionHint);
      }
    }

    if (isSocratic && !isConcise) {
      parts.push(
        pickFresh(
          [
            `How does that line up with what you were picturing—or is there a specific part you want to zoom in on?`,
            `Curious what got you thinking about this—are you applying it to something specific right now?`,
          ],
          seed,
          recentAssistantText
        )
      );
    }

    return parts.join('\n\n');
  }

  private tryFactsAndUtilities(prompt: string, seed: number, recentAssistantText: string): string | null {
    const lower = prompt.toLowerCase().trim();

    // Time / date queries
    if (/\b(what time is it|current time|what's the date|what is the date|today's date|what day is it)\b/i.test(lower)) {
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
      const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      return `Right now on the server clock it's **${dateStr}** at **${timeStr}**.`;
    }

    // Capital cities
    const capMatch = lower.match(/capital\s+(?:city\s+)?of\s+(?:the\s+)?([a-z\s]+?)(?:\?|$|\.)/i);
    if (capMatch) {
      const country = capMatch[1].trim().toLowerCase();
      const capital = ALL_COUNTRY_CAPITALS[country];
      if (capital) {
        const prettyCountry = country.replace(/\b\w/g, (c) => c.toUpperCase());
        return pickFresh(
          [
            `The capital of **${prettyCountry}** is **${capital}**.`,
            `That's **${capital}**!`,
            `It's **${capital}**.`,
          ],
          seed,
          recentAssistantText
        );
      }
    }

    // Structured list / enumeration lookups (elements, planets, continents, oceans, countries, currencies, programming languages)
    const listReply = this.tryListAndEnumQuery(lower, seed);
    if (listReply) {
      return listReply;
    }

    // Quick factual queries
    for (const fact of ALL_QUICK_FACTS) {
      if (fact.pattern.test(lower)) {
        return pickFresh(fact.answers, seed, recentAssistantText);
      }
    }

    // World currency lookup
    const currMatch = lower.match(
      /(?:currency\s+(?:of|in)|what(?:'s| is)?\s+(?:the\s+)?currency\s+(?:of|in)|what\s+currency\s+(?:does|do|is\s+used\s+in))\s+(?:the\s+)?([a-z\s]+?)(?:\?|$|\.)/i
    );
    if (currMatch) {
      const country = currMatch[1].replace(/\s+(?:use|have)$/i, '').trim().toLowerCase();
      const currency = WORLD_CURRENCIES[country];
      if (currency) {
        const prettyCountry = country.replace(/\b\w/g, (c) => c.toUpperCase());
        return `The currency used in **${prettyCountry}** is the **${currency}**.`;
      }
    }

    // Periodic table element lookup
    const elemNumMatch = lower.match(/(?:what is )?element\s+(?:number\s+|#)?(\d{1,3})\b/i);
    if (elemNumMatch) {
      const num = Number(elemNumMatch[1]);
      const found = PERIODIC_ELEMENTS.find((e) => e.number === num);
      if (found) {
        return `Element **#${found.number}** is **${found.name} (${found.symbol})**, a ${found.category}. ${found.fact}`;
      }
    }

    const elemNameMatch = lower.match(
      /(?:atomic number(?:\s+of)?|chemical symbol(?:\s+for|\s+of)?|symbol\s+(?:for|of)|tell me about\s+the\s+element|periodic table)\s+([a-z]{1,16})\b/i
    );
    if (elemNameMatch) {
      const key = elemNameMatch[1].trim().toLowerCase();
      const found = PERIODIC_ELEMENTS.find(
        (e) => e.name.toLowerCase() === key || e.symbol.toLowerCase() === key
      );
      if (found) {
        return `**${found.name}** (symbol **${found.symbol}**, atomic number **${found.number}**) is a ${found.category}. ${found.fact}`;
      }
    }

    // Summarizer when user pastes long text
    if (/^(?:summarize|tl;?dr|give me a summary of)[:\s]+([\s\S]{80,})/i.test(prompt)) {
      const body = prompt.replace(/^(?:summarize|tl;?dr|give me a summary of)[:\s]+/i, '').trim();
      const sentences = body
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 15);
      if (sentences.length >= 2) {
        const picked = [sentences[0], sentences[Math.floor(sentences.length / 2)], sentences[sentences.length - 1]];
        const unique = Array.from(new Set(picked));
        return [
          `Here’s the gist of what you shared:`,
          ...unique.map((s) => `- ${s}`),
        ].join('\n');
      }
    }

    // Word / character counter
    const countMatch = prompt.match(/^(?:count\s+(?:words|characters|chars)\s*(?:in|:)?\s*)([\s\S]+)/i);
    if (countMatch && countMatch[1].trim().length > 0) {
      const text = countMatch[1].trim();
      const words = text.split(/\s+/).filter(Boolean).length;
      return `That comes out to **${words} ${words === 1 ? 'word' : 'words'}** and **${text.length} characters**.`;
    }

    return null;
  }

  private tryListAndEnumQuery(lower: string, seed: number): string | null {
    const isListPrompt =
      this.isListOrEnumQuery(lower) ||
      /^(?:what are (?:the )?)?(?:periodic table elements|elements (?:in|on|of) the periodic table|noble gases|alkali metals|halogens|planets in our solar system|continents|oceans)\??$/i.test(
        lower
      );

    if (!isListPrompt) return null;

    const WORD_COUNTS: Record<string, number> = {
      one: 1, two: 2, three: 3, four: 4, five: 5,
      six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
      eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
      couple: 2, few: 3, several: 5, some: 5,
    };

    const wantsAll = /\b(all|every)\b/i.test(lower);
    let requestedCount: number | null = null;
    const numMatch = lower.match(
      /\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|couple|few|several|some)\b/i
    );
    if (numMatch) {
      const tok = numMatch[1].toLowerCase();
      requestedCount = /^\d+$/.test(tok) ? parseInt(tok, 10) : (WORD_COUNTS[tok] ?? null);
    }

    const pickSpread = <T>(items: T[], count: number): T[] => {
      if (count >= items.length) return items;
      const start = Math.abs(seed) % items.length;
      const stride = items.length >= 12 ? 7 : 1;
      const picked: T[] = [];
      const used = new Set<number>();
      let idx = start;
      while (picked.length < count && used.size < items.length) {
        if (!used.has(idx)) {
          used.add(idx);
          picked.push(items[idx]);
        }
        idx = (idx + stride) % items.length;
      }
      return picked;
    };

    // 1. Periodic table elements (general or by group/category)
    const isElementDomain =
      /\b(periodic table|chemical elements?|noble gas(?:es)?|alkali metals?|alkaline earth metals?|halogens?|metalloids?|transition metals?|post-transition metals?|non-?metals?|actinides?)\b/i.test(
        lower
      ) ||
      (/\belements?\b/i.test(lower) &&
        !/\b(html|css|xml|svg|dom|ui|ux|design|story|plot|music|array|matrix|set|classical|avatar|four elements)\b/i.test(
          lower
        ));

    if (isElementDomain) {
      let pool = PERIODIC_ELEMENTS;
      let categoryLabel = 'elements from the periodic table';

      if (/\bnoble gas(?:es)?\b/i.test(lower)) {
        pool = PERIODIC_ELEMENTS.filter((e) => e.category === 'noble gas');
        categoryLabel = 'noble gases';
      } else if (/\balkaline earth\b/i.test(lower)) {
        pool = PERIODIC_ELEMENTS.filter((e) => e.category === 'alkaline earth metal');
        categoryLabel = 'alkaline earth metals';
      } else if (/\balkali metals?\b/i.test(lower)) {
        pool = PERIODIC_ELEMENTS.filter((e) => e.category === 'alkali metal');
        categoryLabel = 'alkali metals';
      } else if (/\bhalogens?\b/i.test(lower)) {
        pool = PERIODIC_ELEMENTS.filter((e) => e.category === 'halogen');
        categoryLabel = 'halogens';
      } else if (/\bmetalloids?\b/i.test(lower)) {
        pool = PERIODIC_ELEMENTS.filter((e) => e.category === 'metalloid');
        categoryLabel = 'metalloids';
      } else if (/\bpost-transition\b/i.test(lower)) {
        pool = PERIODIC_ELEMENTS.filter((e) => e.category === 'post-transition metal');
        categoryLabel = 'post-transition metals';
      } else if (/\btransition metals?\b/i.test(lower)) {
        pool = PERIODIC_ELEMENTS.filter((e) => e.category === 'transition metal');
        categoryLabel = 'transition metals';
      } else if (/\bnon-?metals?\b/i.test(lower)) {
        pool = PERIODIC_ELEMENTS.filter((e) => e.category === 'nonmetal');
        categoryLabel = 'nonmetals';
      } else if (/\b(actinides?|radioactive)\b/i.test(lower)) {
        pool = PERIODIC_ELEMENTS.filter((e) => e.category === 'actinide' || e.name === 'Radium');
        categoryLabel = 'radioactive heavy elements';
      } else if (/\bmetals?\b/i.test(lower)) {
        pool = PERIODIC_ELEMENTS.filter(
          (e) =>
            e.category.includes('metal') &&
            !e.category.includes('nonmetal') &&
            !e.category.includes('metalloid')
        );
        categoryLabel = 'metallic elements';
      } else if (/\bgas(?:es)?\b/i.test(lower)) {
        pool = PERIODIC_ELEMENTS.filter(
          (e) =>
            e.category === 'noble gas' ||
            ['Hydrogen', 'Nitrogen', 'Oxygen', 'Fluorine', 'Chlorine'].includes(e.name)
        );
        categoryLabel = 'gaseous elements';
      }

      if (requestedCount && requestedCount > PERIODIC_ELEMENTS.length && pool === PERIODIC_ELEMENTS) {
        return null;
      }

      const count = wantsAll ? pool.length : Math.min(Math.max(1, requestedCount ?? 5), pool.length);
      const chosen = wantsAll ? pool : pickSpread(pool, count);
      const lines = chosen.map(
        (e, i) =>
          `${i + 1}. **${e.name} (${e.symbol})** — atomic number **${e.number}** *(${e.category})*: ${e.fact}`
      );
      return `Here ${chosen.length === 1 ? 'is' : 'are'} **${chosen.length} ${categoryLabel}**:\n\n${lines.join('\n')}`;
    }

    // 2. Planets in the solar system
    if (/\bplanets?\b/i.test(lower) && !/\bexoplanet/i.test(lower)) {
      const ALL_PLANETS = [
        { name: 'Mercury', kind: 'rocky', note: 'The smallest planet and closest to the Sun.' },
        { name: 'Venus', kind: 'rocky', note: 'The hottest planet due to its thick greenhouse atmosphere.' },
        { name: 'Earth', kind: 'rocky', note: 'Our home world—the only known planet with liquid surface oceans and life.' },
        { name: 'Mars', kind: 'rocky', note: 'The iron-oxide "Red Planet," home to Olympus Mons.' },
        { name: 'Jupiter', kind: 'giant', note: 'The largest planet in the solar system, famous for its Great Red Spot.' },
        { name: 'Saturn', kind: 'giant', note: 'Gas giant encircled by bright icy rings.' },
        { name: 'Uranus', kind: 'giant', note: 'An ice giant that rotates tilted sharply on its side (~98°).' },
        { name: 'Neptune', kind: 'giant', note: 'The outermost major planet, whipped by supersonic winds.' },
      ];
      let pool = ALL_PLANETS;
      let label = 'planets in our solar system';
      if (/\b(rocky|inner|terrestrial)\b/i.test(lower)) {
        pool = ALL_PLANETS.filter((p) => p.kind === 'rocky');
        label = 'inner rocky planets';
      } else if (/\b(outer|giant|gas)\b/i.test(lower)) {
        pool = ALL_PLANETS.filter((p) => p.kind === 'giant');
        label = 'outer giant planets';
      }
      if (requestedCount && requestedCount > pool.length) return null;
      const count = wantsAll ? pool.length : Math.min(Math.max(1, requestedCount ?? 8), pool.length);
      const chosen = pool.slice(0, count);
      return `Here are **${chosen.length} ${label}**:\n\n${chosen
        .map((p, i) => `${i + 1}. **${p.name}** — ${p.note}`)
        .join('\n')}`;
    }

    // 3. Continents
    if (/\bcontinents?\b/i.test(lower)) {
      const CONTINENTS = [
        'Asia', 'Africa', 'North America', 'South America', 'Antarctica', 'Europe', 'Australia (Oceania)',
      ];
      if (requestedCount && requestedCount > CONTINENTS.length) return null;
      const count = wantsAll ? CONTINENTS.length : Math.min(Math.max(1, requestedCount ?? 7), CONTINENTS.length);
      const chosen = count === CONTINENTS.length ? CONTINENTS : pickSpread(CONTINENTS, count);
      return `Here are **${chosen.length} ${chosen.length === 1 ? 'continent' : 'continents'}**:\n\n${chosen
        .map((c, i) => `${i + 1}. **${c}**`)
        .join('\n')}`;
    }

    // 4. Oceans
    if (/\boceans?\b/i.test(lower)) {
      const OCEANS = [
        'Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Southern Ocean', 'Arctic Ocean',
      ];
      if (requestedCount && requestedCount > OCEANS.length) return null;
      const count = wantsAll ? OCEANS.length : Math.min(Math.max(1, requestedCount ?? 5), OCEANS.length);
      const chosen = OCEANS.slice(0, count);
      return `Here are **${chosen.length} ${chosen.length === 1 ? 'ocean' : 'oceans'} on Earth**:\n\n${chosen
        .map((o, i) => `${i + 1}. **${o}**`)
        .join('\n')}`;
    }

    // 5. Generic countries / capitals (skip region- or attribute-filtered requests so web search handles those)
    if (
      /\b(countries|capitals)\b/i.test(lower) &&
      !/\b(richest|largest|smallest|poorest|safest|oldest|happiest|populated|european|asian|african|american|island|landlocked|speaking)\b/i.test(
        lower
      )
    ) {
      const SKIP_ALIASES = new Set(['usa', 'america', 'uk', 'england', 'korea', 'dr congo', 'cabo verde', "cote d'ivoire", 'east timor', 'the gambia']);
      const entries = Object.entries(ALL_COUNTRY_CAPITALS).filter(([country]) => !SKIP_ALIASES.has(country));
      const count = Math.min(Math.max(1, requestedCount ?? 5), 20);
      const chosen = pickSpread(entries, count);
      const wantsCapitals = /\bcapitals?\b/i.test(lower);
      const lines = chosen.map(([country, capital], i) => {
        const prettyCountry = country.replace(/\b\w/g, (c) => c.toUpperCase());
        return wantsCapitals
          ? `${i + 1}. **${prettyCountry}** — capital: **${capital}**`
          : `${i + 1}. **${prettyCountry}** (capital: ${capital})`;
      });
      return `Here are **${chosen.length} countries${wantsCapitals ? ' and their capitals' : ''}**:\n\n${lines.join('\n')}`;
    }

    // 6. World currencies
    if (
      /\bcurrenc(?:y|ies)\b/i.test(lower) &&
      !/\b(crypto|digital|strongest|weakest|oldest|reserve)\b/i.test(lower)
    ) {
      const seenCurrencies = new Set<string>();
      const uniqueCurrencies: Array<{ country: string; currency: string }> = [];
      for (const [country, currency] of Object.entries(WORLD_CURRENCIES)) {
        if (seenCurrencies.has(currency)) continue;
        seenCurrencies.add(currency);
        uniqueCurrencies.push({
          country: country.replace(/\b\w/g, (c) => c.toUpperCase()),
          currency,
        });
      }
      const count = Math.min(Math.max(1, requestedCount ?? 5), uniqueCurrencies.length);
      const chosen = pickSpread(uniqueCurrencies, count);
      return `Here are **${chosen.length} world currencies**:\n\n${chosen
        .map((c, i) => `${i + 1}. **${c.currency}** (used in ${c.country})`)
        .join('\n')}`;
    }

    // 7. Programming languages
    if (/\b(?:programming|coding|software)\s+languages?\b/i.test(lower)) {
      const PROG_LANGS = [
        { name: 'Python', desc: 'Clean syntax; dominant in AI, data science, automation, and backend APIs.' },
        { name: 'JavaScript', desc: 'Runs natively in every web browser and powers interactive web apps.' },
        { name: 'TypeScript', desc: 'Typed superset of JavaScript built for safer, large-scale apps.' },
        { name: 'Java', desc: 'Portable object-oriented workhorse across enterprise backends and Android.' },
        { name: 'C++', desc: 'High-performance systems language for game engines, browsers, and robotics.' },
        { name: 'Go (Golang)', desc: 'Fast, compiled language designed by Google for cloud services and networking.' },
        { name: 'Rust', desc: 'Memory-safe systems programming without a garbage collector.' },
        { name: 'C#', desc: 'Microsoft’s versatile language for .NET backends, desktop apps, and Unity games.' },
        { name: 'SQL', desc: 'Declarative query language for relational databases like PostgreSQL and SQLite.' },
        { name: 'Swift', desc: 'Apple’s modern language for iOS, macOS, and watchOS apps.' },
      ];
      const count = Math.min(Math.max(1, requestedCount ?? 5), PROG_LANGS.length);
      const chosen = PROG_LANGS.slice(0, count);
      return `Here are **${chosen.length} widely used programming languages**:\n\n${chosen
        .map((l, i) => `${i + 1}. **${l.name}** — ${l.desc}`)
        .join('\n')}`;
    }

    return null;
  }

  private tryMathOrConversion(prompt: string): string | null {
    const lower = prompt.toLowerCase().trim();

    if (/\b(letter\s+x|alphabet|consonant|vowel|pronounce\s+x)\b/i.test(lower)) {
      return `The letter **X** is the 24th letter of the alphabet. Depending on the word, it usually sounds like *"ks"* (like in *box*), *"gz"* (like in *exam*), or a *"z"* sound at the start of words like *xylophone*.`;
    }

    const eqMatch = lower.match(/(?:solve(?:\s+for\s+x)?[:\s]*)?(-?\d*)\s*x\s*([+-]\s*\d+)?\s*=\s*(-?\d+)/i);
    if (eqMatch) {
      const aStr = eqMatch[1].trim();
      const a = aStr === '' ? 1 : aStr === '-' ? -1 : parseFloat(aStr);
      const b = eqMatch[2] ? parseFloat(eqMatch[2].replace(/\s+/g, '')) : 0;
      const c = parseFloat(eqMatch[3]);
      if (a !== 0 && Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c)) {
        const xVal = Math.round(((c - b) / a) * 1_000_000) / 1_000_000;
        return `For that equation, **x = ${xVal}** (moving ${b >= 0 ? `-${b}` : `+${Math.abs(b)}`} over gives \`${a}x = ${c - b}\`, then divide by \`${a}\`).`;
      }
    }

    const pctMatch = lower.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/);
    if (pctMatch) {
      const pct = parseFloat(pctMatch[1]);
      const base = parseFloat(pctMatch[2]);
      const ans = Math.round(((pct / 100) * base) * 10000) / 10000;
      return `${pct}% of ${base} works out to **${ans.toLocaleString('en-US')}**.`;
    }

    const sqrtMatch = lower.match(/(?:sqrt\s*\(\s*|square root of\s+)(\d+(?:\.\d+)?)\s*\)?/);
    if (sqrtMatch) {
      const num = parseFloat(sqrtMatch[1]);
      const root = Math.round(Math.sqrt(num) * 1_000_000) / 1_000_000;
      return `The square root of ${num.toLocaleString('en-US')} is **${root.toLocaleString('en-US')}**.`;
    }

    const tempMatch = lower.match(/(-?\d+(?:\.\d+)?)\s*°?\s*(f|fahrenheit|c|celsius)\s*(?:to|in)\s*(f|fahrenheit|c|celsius)/);
    if (tempMatch) {
      const val = parseFloat(tempMatch[1]);
      const from = tempMatch[2][0];
      const to = tempMatch[3][0];
      if (from === 'f' && to === 'c') {
        const c = Math.round((((val - 32) * 5) / 9) * 100) / 100;
        return `${val}°F is **${c}°C**.`;
      }
      if (from === 'c' && to === 'f') {
        const f = Math.round(((val * 9) / 5 + 32) * 100) / 100;
        return `${val}°C is **${f}°F**.`;
      }
    }

    const primeMatch = lower.match(/^is\s+(\d{1,9})\s+(?:a\s+)?prime(?:\s+number)?\??$/i);
    if (primeMatch) {
      const n = parseInt(primeMatch[1], 10);
      if (n < 2) return `**${n}** is not a prime number (primes start at 2).`;
      let divisor: number | null = null;
      for (let i = 2; i * i <= n; i++) {
        if (n % i === 0) {
          divisor = i;
          break;
        }
      }
      return divisor === null
        ? `Yes—**${n.toLocaleString('en-US')}** is a prime number!`
        : `No—**${n.toLocaleString('en-US')}** isn't prime because it divides cleanly by **${divisor}** (\`${n} = ${divisor} × ${n / divisor}\`).`;
    }

    const factMatch = lower.match(/^(?:(\d{1,3})!|factorial\s+of\s+(\d{1,3}))\??$/i);
    if (factMatch) {
      const n = parseInt(factMatch[1] || factMatch[2], 10);
      if (n >= 0 && n <= 170) {
        let acc = 1n;
        for (let i = 2n; i <= BigInt(n); i++) acc *= i;
        const formatted = formatBigIntWithCommas(acc);
        return formatted.length > 60
          ? `**${n}! = ${Number(acc).toExponential(6)}** (that’s ${acc.toString().length} digits long!).`
          : `**${n}! = ${formatted}**`;
      }
    }

    const compoundMatch = lower.match(
      /compound interest\s+(?:on|for)\s+\$?(\d+(?:\.\d+)?)\s+(?:at|@)\s+(\d+(?:\.\d+)?)%?\s+(?:for|over)\s+(\d+(?:\.\d+)?)\s+years?/i
    );
    if (compoundMatch) {
      const p = parseFloat(compoundMatch[1]);
      const r = parseFloat(compoundMatch[2]) / 100;
      const t = parseFloat(compoundMatch[3]);
      if (p > 0 && t > 0 && t <= 200) {
        const finalAmt = p * Math.pow(1 + r, t);
        const gain = finalAmt - p;
        return `Compounding **$${p.toLocaleString('en-US')}** at **${compoundMatch[2]}%** annually for **${t} years** grows to **$${finalAmt.toLocaleString('en-US', { maximumFractionDigits: 2 })}** (an extra **$${gain.toLocaleString('en-US', { maximumFractionDigits: 2 })}** in interest).`;
      }
    }

    const unitMatch = lower.match(
      /(\d+(?:\.\d+)?)\s*(miles?|mi|km|kilometers?|lbs?|pounds?|kg|kilograms?|inches?|in|cm|centimeters?|feet|ft|meters?|m|oz|ounces?|grams?|g|gallons?|gal|liters?|l|mb|megabytes?|gb|gigabytes?|tb|terabytes?|mph|kmh|kph)\s*(?:to|in)\s*(miles?|mi|km|kilometers?|lbs?|pounds?|kg|kilograms?|inches?|in|cm|centimeters?|feet|ft|meters?|m|oz|ounces?|grams?|g|gallons?|gal|liters?|l|mb|megabytes?|gb|gigabytes?|tb|terabytes?|mph|kmh|kph)/
    );
    if (unitMatch) {
      const val = parseFloat(unitMatch[1]);
      const from = unitMatch[2];
      const to = unitMatch[3];
      const r3 = (x: number) => (Math.round(x * 1000) / 1000).toLocaleString('en-US');
      if (/^(miles?|mi)$/.test(from) && /^(km|kilometers?)$/.test(to)) return `${val} miles is right around **${r3(val * 1.60934)} km**.`;
      if (/^(km|kilometers?)$/.test(from) && /^(miles?|mi)$/.test(to)) return `${val} km is right around **${r3(val / 1.60934)} miles**.`;
      if (/^(lbs?|pounds?)$/.test(from) && /^(kg|kilograms?)$/.test(to)) return `${val} lbs is roughly **${r3(val * 0.453592)} kg**.`;
      if (/^(kg|kilograms?)$/.test(from) && /^(lbs?|pounds?)$/.test(to)) return `${val} kg is roughly **${r3(val / 0.453592)} lbs**.`;
      if (/^(inches?|in)$/.test(from) && /^(cm|centimeters?)$/.test(to)) return `${val} inches is **${r3(val * 2.54)} cm**.`;
      if (/^(cm|centimeters?)$/.test(from) && /^(inches?|in)$/.test(to)) return `${val} cm is roughly **${r3(val / 2.54)} inches**.`;
      if (/^(feet|ft)$/.test(from) && /^(meters?|m)$/.test(to)) return `${val} ft is roughly **${r3(val * 0.3048)} meters**.`;
      if (/^(meters?|m)$/.test(from) && /^(feet|ft)$/.test(to)) return `${val} meters is roughly **${r3(val / 0.3048)} ft**.`;
      if (/^(oz|ounces?)$/.test(from) && /^(grams?|g)$/.test(to)) return `${val} oz is roughly **${r3(val * 28.3495)} grams**.`;
      if (/^(grams?|g)$/.test(from) && /^(oz|ounces?)$/.test(to)) return `${val} g is roughly **${r3(val / 28.3495)} oz**.`;
      if (/^(gallons?|gal)$/.test(from) && /^(liters?|l)$/.test(to)) return `${val} gallons (US) is roughly **${r3(val * 3.78541)} liters**.`;
      if (/^(liters?|l)$/.test(from) && /^(gallons?|gal)$/.test(to)) return `${val} liters is roughly **${r3(val / 3.78541)} gallons (US)**.`;
      if (/^mph$/.test(from) && /^(kmh|kph)$/.test(to)) return `${val} mph is roughly **${r3(val * 1.60934)} km/h**.`;
      if (/^(kmh|kph)$/.test(from) && /^mph$/.test(to)) return `${val} km/h is roughly **${r3(val / 1.60934)} mph**.`;
      if (/^(mb|megabytes?)$/.test(from) && /^(gb|gigabytes?)$/.test(to)) return `${val} MB is **${r3(val / 1024)} GiB** (or **${r3(val / 1000)} GB** decimal).`;
      if (/^(gb|gigabytes?)$/.test(from) && /^(mb|megabytes?)$/.test(to)) return `${val} GB is **${r3(val * 1024)} MiB** (or **${r3(val * 1000)} MB** decimal).`;
      if (/^(tb|terabytes?)$/.test(from) && /^(gb|gigabytes?)$/.test(to)) return `${val} TB is **${r3(val * 1024)} GiB** (or **${r3(val * 1000)} GB** decimal).`;
    }

    const modMatch = lower.match(/^(?:what is\s+)?(-?\d+)\s*(?:mod|modulo)\s*(-?\d+)\??$/i);
    if (modMatch) {
      const a = BigInt(modMatch[1]);
      const b = BigInt(modMatch[2]);
      if (b !== 0n) {
        const rem = a % b;
        return `**${a.toString()} mod ${b.toString()} = ${rem.toString()}**`;
      }
    }

    const mathCandidate = prompt
      .replace(/^(what is|what's|whats|calculate|compute|solve|evaluate|find)\s+/i, '')
      .replace(/\?+$/g, '')
      .trim();

    const evaluated = evaluateMathExpression(mathCandidate);
    if (evaluated) {
      const sameRaw = evaluated.raw === evaluated.formatted;
      return sameRaw
        ? `**${evaluated.normalizedExpr} = ${evaluated.formatted}**`
        : `${evaluated.normalizedExpr} comes out to **${evaluated.formatted}** (\`${evaluated.raw}\`).`;
    }

    return null;
  }

  private handleCreativeWriting(
    prompt: string,
    seed: number,
    recentAssistantText: string,
    isConcise: boolean
  ): string | null {
    const lower = prompt.toLowerCase();

    if (/\b(joke|funny|make me laugh|pun)\b/i.test(lower)) {
      const jokes = [
        `Why do programmers prefer dark mode?\n\nBecause light attracts bugs.`,
        `A SQL query walks into a bar, sees two tables, and asks:\n\n*"Mind if I join you?"*`,
        `Why did the developer go broke?\n\nBecause they used up all their cache.`,
        `I told my computer I needed a break, and now it won’t stop sending me KitKat ads.`,
        `Why don’t scientists trust atoms?\n\nBecause they make up literally everything.`,
        `What do you call fake spaghetti?\n\nAn impasta.`,
      ];
      return pickFresh(jokes, seed, recentAssistantText);
    }

    if (/\b(riddle|brainteaser)\b/i.test(lower)) {
      const riddles = [
        `Here's one for you:\n\n*I speak without a mouth and hear without ears. I have nobody, yet I come alive with wind. What am I?*\n\n**Answer:** An echo.`,
        `Try this one:\n\n*The more of me you take, the more you leave behind. What am I?*\n\n**Answer:** Footsteps.`,
        `Here's a quick brainteaser:\n\n*I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?*\n\n**Answer:** A map.`,
      ];
      return pickFresh(riddles, seed, recentAssistantText);
    }

    if (/\b(poem|haiku|poetry|verse)\b/i.test(lower)) {
      const topicMatch = prompt.match(/(?:about|on|for)\s+([^.!?\n]+)/i);
      const theme = topicMatch ? topicMatch[1].trim() : 'quiet mornings';
      if (/\bhaiku\b/i.test(lower)) {
        const haikus = [
          `> Warm light through the glass,\n> Thoughts drift toward ${theme},\n> Time slows down to breathe.`,
          `> Soft wind stirs the air,\n> Holding hints of ${theme},\n> Stillness fills the room.`,
        ];
        return pickFresh(haikus, seed, recentAssistantText);
      }

      const poems = [
        [
          `There’s a quiet kind of magic in ${theme},`,
          `the way small details linger past the noise,`,
          `turning ordinary minutes into something`,
          `worth slowing down to notice and enjoy.`,
          '',
          `No rush to pin every meaning down—`,
          `just space to watch the light shift across the day`,
          `and carry a little steadiness forward.`,
        ].join('\n'),
        [
          `When the pace of the afternoon softens,`,
          `${theme} finds its own unhurried rhythm—`,
          `half memory, half open possibility,`,
          `waiting quietly between the lines.`,
        ].join('\n'),
      ];
      const chosen = pickFresh(poems, seed, recentAssistantText);
      return isConcise ? chosen : `${chosen}\n\nLet me know if you want a different mood, rhyme style, or length.`;
    }

    if (/\b(email|message|letter|cover letter|apology|resignation|follow up|follow-up)\b/i.test(lower)) {
      const aboutMatch = prompt.match(/(?:about|for|regarding|to)\s+([^.!?\n]+)/i);
      const subject = aboutMatch ? aboutMatch[1].trim() : 'checking in on next steps';
      return [
        `Here’s a natural draft you can tweak and send:`,
        '',
        `**Subject:** Quick note about ${subject}`,
        '',
        `Hi [Name],`,
        '',
        `Hope your week’s going well. I wanted to reach out quickly regarding ${subject} and see where things stand on your end.`,
        '',
        `If it’s helpful, I’m happy to jump on a quick call or adjust the timing—just let me know what works best for you.`,
        '',
        `Best,`,
        `[Your Name]`,
      ].join('\n');
    }

    return null;
  }

  private handleHumanConversation(
    lower: string,
    personalization: PersonalizationContext,
    seed: number,
    recentAssistantText: string
  ): string | null {
    const firstName = personalization.displayName?.trim().split(/\s+/)[0];
    const nameGreeting = firstName && seed % 2 === 0 ? `, ${firstName}` : '';

    // Greetings
    if (/^(hi|hello|hey|yo|sup|howdy|good morning|good afternoon|good evening|hii+|heyy+)[!.\s]*$/i.test(lower)) {
      const greetings = [
        `Hey${nameGreeting}! What's on your mind today?`,
        `Hi${nameGreeting}—good to see you. What are we working on?`,
        `Hey there${nameGreeting}! Need help figuring something out, writing something, or just chatting?`,
        `Morning! Well, or whatever time it is where you are—what can I help you with?`,
      ];
      return pickFresh(greetings, seed, recentAssistantText);
    }

    // How are you
    if (
      /\b(how are (you|u)|how's it going|how are things|what's up|whats up)\b/i.test(lower) &&
      lower.length < 45 &&
      !/\b(news|latest|headlines|weather|price|stock|score|world|today|happening)\b/i.test(lower)
    ) {
      const replies = [
        `Doing pretty well, thanks for asking! How's your day going?`,
        `All good over here—ready to help out whenever you are. What have you been up to today?`,
        `Can't complain! What's keeping you busy right now?`,
      ];
      return pickFresh(replies, seed, recentAssistantText);
    }

    // Thanks
    if (/^(thanks|thank you|thx|ty|appreciate it|cheers|awesome|cool|nice|great|got it|makes sense)[!.\s]*$/i.test(lower)) {
      const replies = [
        `Anytime! Let me know if anything else comes up.`,
        `Glad that helped—just shout if you want to dig into something else.`,
        `Happy to help!`,
        `You've got it. What's next?`,
      ];
      return pickFresh(replies, seed, recentAssistantText);
    }

    // Emotional / everyday states
    if (/\b(i'm tired|im tired|i am tired|exhausted|sleepy|burnt out|burned out)\b/i.test(lower)) {
      return pickFresh(
        [
          `Sounds like you've been pushing hard. If you don't have to power through right now, even stepping away for 15 minutes of water and zero screens helps a lot—or if you do have to finish something, tell me what it is and we can break it into tiny steps so you don't have to think as hard.`,
          `Rough feeling when your brain is running on fumes. Want to offload some of the mental work onto me for whatever you're trying to finish, or just call it a day soon?`,
        ],
        seed,
        recentAssistantText
      );
    }

    if (/\b(i'm bored|im bored|i am bored|nothing to do)\b/i.test(lower)) {
      return pickFresh(
        [
          `Boredom's a weird itch—we could play with a quick coding mini-project, try a brainteaser, brainstorm something random, or dive into a weird science rabbit hole. Which direction sounds least boring?`,
          `Want a quick distraction? I can throw you a riddle, explain something genuinely strange about space, or help you build a tiny game or script in five minutes.`,
        ],
        seed,
        recentAssistantText
      );
    }

    if (/\b(i'm stressed|im stressed|overwhelmed|anxious|stuck|frustrated)\b/i.test(lower)) {
      return pickFresh(
        [
          `Take a breath—everything feels heavier when it's all swirling in your head at once. Tell me the single thing nagging at you most right now, and we'll untangle it one piece at a time.`,
          `That's a tough spot to be in. Want to vent about what's going on, or dump the messy list here so we can sort out what actually needs attention first?`,
        ],
        seed,
        recentAssistantText
      );
    }

    // Asking about languages supported
    if (
      /\b(what languages|which languages|how many languages|other languages|not english|non-english|speak spanish|speak french|speak german|speak japanese|speak chinese|speak korean|speak arabic|speak hindi|understand other languages)\b/i.test(
        lower
      )
    ) {
      return pickFresh(
        [
          `Yes! I understand and reply naturally in many major languages—including **Spanish, French, German, Portuguese, Italian, Dutch, Chinese, Japanese, Korean, Arabic, Hindi, Russian, Ukrainian, Turkish, Vietnamese, Indonesian, Thai, Polish, Swedish, Filipino**, and more.\n\nJust write to me directly in your preferred language, ask me to **"answer in [language]"**, or ask me to **translate** phrases anytime!`,
        ],
        seed,
        recentAssistantText
      );
    }

    // Asking capabilities naturally
    if (/\b(what can (you|u) do|who are (you|u)|how can (you|u) help|what do (you|u) do)\b/i.test(lower)) {
      return pickFresh(
        [
          `Think of me as a curious thinking partner and all-around helper. I can talk with you across 25+ languages, generate pictures of anything you describe, talk through tough decisions or debate big ideas with a real point of view, break down science, philosophy, psychology, economics, history, and tech in plain English, write and debug code, search the live web for fresh facts, and remember what we've talked about across sessions.\n\nWhat's on your mind today?`,
          `Quite a lot! You can chat with me in many languages, ask me to draw or generate pictures of anything, brainstorm or stress-test an idea together, weigh a tricky choice, explore philosophy, science, history, or psychology, write code, crunch math, or look up current facts online—and I pick up on your style and past questions as we go.\n\nWhere do you want to start?`,
        ],
        seed,
        recentAssistantText
      );
    }

    return null;
  }

  private isLiveOrLatestWebQuery(lower: string): boolean {
    if (
      /^(?:can you\s+|please\s+|could you\s+)?(?:search(?:\s+the\s+web)?|look\s+up|google|find\s+online|check\s+online)\b/i.test(
        lower
      )
    ) {
      return true;
    }
    // Keep server-clock time/date queries local rather than hitting live web search
    if (
      /\b(what time is it|current time|what's the date|what is the date|today's date|what day is it)\b/i.test(
        lower
      )
    ) {
      return false;
    }
    return /\b(weather|forecast|temperature in|stock price|share price|market cap|bitcoin price|ethereum price|crypto price|exchange rate|price of|how much does .* cost|news|headlines|breaking|current events|trending|latest|recent|recently|today's news|todays news|right now|current president|current ceo|prime minister|who is the ceo|who is the president|who won|winner of|score of|live score|standings|box office|billboard|election|release date|when did .* come out|what happened (?:in|to|with|at)|2025|2026|2027)\b/i.test(
      lower
    );
  }

  private isExplicitOrLiveWebQuery(lower: string): boolean {
    if (this.isLiveOrLatestWebQuery(lower)) {
      return true;
    }
    if (
      /\b(population of|gdp of|net worth|how old is|who is|who was|when did|when was|where is|where are|how many|how tall|how far|how long|what year|which country|who invented|who discovered|what breed|what sort of|what kind of|symptoms of|side effects of)\b/i.test(
        lower
      )
    ) {
      return true;
    }
    return false;
  }

  private composeWebAnswer(
    searchRes: WebSearchResponse,
    personalization: PersonalizationContext,
    seed: number
  ): { text: string; sources: string[] } | null {
    if (searchRes.results.length === 0) return null;

    if (searchRes.weatherSummary) {
      return {
        text: `${searchRes.weatherSummary}\n\nSource: [Open-Meteo](https://open-meteo.com/)`,
        sources: ['https://open-meteo.com/'],
      };
    }

    const isConcise = personalization.responseLength === 'concise';
    const isDetailed = personalization.responseLength === 'detailed';

    // Dedicated crisp multi-headline digest for live news results
    const newsItems = searchRes.results.filter((r) => r.source === 'news');
    if (newsItems.length > 0) {
      const count = isConcise ? 3 : isDetailed ? 5 : 4;
      const picked = newsItems.slice(0, count);
      const lines = picked.map((item) => {
        const cleanTitle = item.title.replace(/[\[\]()]/g, '').trim();
        const dateMatch = item.snippet.match(/\(([^)]+\d{4}[^)]*)\)\.?\s*$/);
        const dateLabel = dateMatch ? ` *(${dateMatch[1]})*` : '';
        return `- **${cleanTitle}**${dateLabel} — [Read](${item.url})`;
      });
      return {
        text: `Here are the latest headlines I found:\n\n${lines.join('\n')}`,
        sources: picked.map((p) => p.url).slice(0, 5),
      };
    }

    const weakQueryFillers = new Set([
      'many', 'much', 'tall', 'long', 'sort', 'kind', 'type', 'mean', 'means',
      'does', 'used', 'work', 'works', 'best', 'good', 'better', 'really',
      'actually', 'today', 'current', 'latest', 'year', 'years', 'recent', 'recently',
      'learn', 'learning', 'get', 'getting', 'find', 'finding', 'buy', 'buying',
      'make', 'making', 'start', 'starting', 'use', 'using', 'need', 'want',
      'give', 'take', 'try', 'feel', 'seem', 'come', 'look', 'ways', 'steps',
      'tips', 'guide', 'help', 'explain', 'difference', 'compare', 'things',
      'list', 'name', 'enumerate', 'mention', 'provide', 'examples', 'example',
      'kinds', 'types', 'one', 'two', 'three', 'four', 'five', 'six', 'seven',
      'eight', 'nine', 'ten', 'eleven', 'twelve', 'top', 'common', 'popular',
      'famous', 'major', 'main', 'different', 'various', 'few', 'several', 'some',
      'news', 'headlines', 'breaking', 'trending', 'happened', 'happening', 'right', 'now',
    ]);
    const queryWords = normalizeWords(searchRes.query).filter((w) => !weakQueryFillers.has(w));
    const effectiveWords = queryWords.length > 0 ? queryWords : normalizeWords(searchRes.query);
    const minRequiredOverlap = effectiveWords.length >= 2 ? 2 : 1;

    const baseRank = { weather: 4, news: 4, instant: 3, wikipedia: 2, web: 2 };
    const scored = searchRes.results
      .map((item) => {
        const lowerTitle = item.title.toLowerCase();
        const lowerSnip = `${item.title} ${item.snippet}`.toLowerCase();
        let overlapCount = 0;
        let titleOverlapCount = 0;
        let weightedHits = 0;
        for (const w of effectiveWords) {
          if (lowerSnip.includes(w)) {
            overlapCount += 1;
            if (lowerTitle.includes(w)) {
              titleOverlapCount += 1;
              weightedHits += 2.4;
            } else {
              weightedHits += 1.2;
            }
          }
        }
        return {
          item,
          overlapCount,
          titleOverlapCount,
          score: baseRank[item.source] + weightedHits,
        };
      })
      .filter((entry) => {
        if (entry.item.source === 'weather' || entry.item.source === 'news') return true;
        if (effectiveWords.length === 0) return true;
        if (entry.item.source === 'instant' && entry.overlapCount >= 1) return true;
        if (entry.overlapCount >= minRequiredOverlap) return true;
        return effectiveWords.length === 1 && entry.titleOverlapCount >= 1;
      })
      .sort((a, b) => b.score - a.score);

    if (scored.length === 0) return null;
    const ordered = scored.map((s) => s.item);

    const primary = ordered[0];
    const cleanSentences = primary.snippet
      .replace(/\s*\.\.\.\s*$/, '')
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 18 && !/^(browse all|learn more|click here|read more)/i.test(s));

    const maxPrimarySentences = isConcise ? 2 : isDetailed ? 4 : 3;
    const mainBody =
      cleanSentences.length > 0
        ? cleanSentences.slice(0, maxPrimarySentences).join(' ')
        : primary.snippet;

    const parts: string[] = [];

    if (isConcise) {
      parts.push(mainBody);
    } else {
      const leadIns = ['', 'From what I found online, ', 'Here’s what turned up: '];
      const lead = seed % 3 === 0 ? '' : leadIns[seed % leadIns.length];
      if (lead && /^[A-Z]/.test(mainBody)) {
        parts.push(`${lead}${mainBody}`);
      } else {
        parts.push(mainBody);
      }

      const secondary = ordered.find(
        (r) =>
          r.url !== primary.url &&
          r.snippet.length > 40 &&
          !mainBody.toLowerCase().includes(r.snippet.slice(0, 30).toLowerCase())
      );
      if (secondary) {
        const secClean = secondary.snippet
          .replace(/\s*\.\.\.\s*$/, '')
          .split(/(?<=[.!?])\s+/)
          .slice(0, isDetailed ? 2 : 1)
          .join(' ')
          .trim();
        if (secClean.length > 25) {
          parts.push(secClean);
        }
      }
    }

    const validSources = ordered
      .slice(0, 3)
      .filter((r) => /^https?:\/\//i.test(r.url));

    const sourceLinks = validSources.map((r) => {
      const safeTitle = r.title.replace(/[\[\]()]/g, '').slice(0, 55).trim() || 'Source';
      return `[${safeTitle}](${r.url})`;
    });

    if (sourceLinks.length > 0) {
      parts.push(`Sources: ${sourceLinks.join(' · ')}`);
    }

    return {
      text: parts.join('\n\n'),
      sources: validSources.map((r) => r.url),
    };
  }

  private handleComparison(
    prompt: string,
    personalization: PersonalizationContext,
    seed: number,
    recentAssistantText: string
  ): string | null {
    const compareMatch = prompt.match(/(?:compare|difference between|vs\.?|versus)\s+(.+)/i);
    if (!compareMatch) return null;

    // Special check for JS vs Python topic
    const lower = prompt.toLowerCase();
    if (/\b(python|py)\b/.test(lower) && /\b(javascript|js|typescript|ts)\b/.test(lower)) {
      const jsPy = ALL_KNOWLEDGE_TOPICS.find((t) => t.id === 'javascript-vs-python');
      if (jsPy) {
        return this.composeHumanTopicReply(jsPy, prompt, personalization, seed, recentAssistantText, false);
      }
    }
    if (/\bsql\b/.test(lower) && /\bnosql\b/.test(lower)) {
      const sqlTopic = ALL_KNOWLEDGE_TOPICS.find((t) => t.id === 'sql-nosql');
      if (sqlTopic) {
        return this.composeHumanTopicReply(sqlTopic, prompt, personalization, seed, recentAssistantText, false);
      }
    }

    // Split around "and" / "vs" / "versus" / "or"
    const sides = compareMatch[1]
      .replace(/\?+$/, '')
      .split(/\b(?:and|vs\.?|versus|or)\b/i)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2);

    if (sides.length >= 2) {
      const t1 = this.rankKnowledgeTopics(sides[0])[0]?.topic;
      const t2 = this.rankKnowledgeTopics(sides[1])[0]?.topic;
      if (t1 && t2 && t1.id !== t2.id) {
        return [
          `Here’s how **${t1.title}** and **${t2.title}** differ at a glance:`,
          `- **${sides[0]}**: ${t1.coreIdea}`,
          `- **${sides[1]}**: ${t2.coreIdea}`,
          `Let me know which angle you care about most (speed, ease of learning, or a real-world example) and we can zoom in.`,
        ].join('\n\n');
      }
    }

    return null;
  }

  public generateReply(
    messages: ChatTurn[],
    personalization: PersonalizationContext,
    temperature = 0.7,
    maxTokens = 640,
    pastMemories: PastMemoryItem[] = []
  ): GenerationResult {
    const rawLastUserMessage =
      [...messages].reverse().find((m) => m.role === 'user')?.content.trim() ?? '';

    const { corrected: lastUserMessage } = this.correctTypos(rawLastUserMessage);
    const lower = lastUserMessage.toLowerCase();

    const recentAssistantTurns = messages
      .filter((m) => m.role === 'assistant')
      .slice(-3);
    const recentAssistantText = recentAssistantTurns.map((m) => m.content).join('\n');
    const previousAssistantText = recentAssistantTurns[recentAssistantTurns.length - 1]?.content;
    const prevUserTurn = [...messages]
      .reverse()
      .find((m, i) => i > 0 && m.role === 'user')?.content;

    const seed = hashText(lower) + messages.length * 17;
    const learnedDetail = this.learnFromInteraction(lastUserMessage);

    const adaptedFor: string[] = [];
    if (personalization.toneStyle) adaptedFor.push(personalization.toneStyle);
    for (const interest of personalization.interests.slice(0, 2)) {
      adaptedFor.push(interest);
    }

    const isConcise = personalization.responseLength === 'concise';
    const isDetailed = personalization.responseLength === 'detailed';

    let finalReply = '';

    const recallReply = this.handlePastRecall(
      lastUserMessage,
      messages,
      pastMemories,
      seed,
      recentAssistantText
    );
    if (recallReply) {
      finalReply = recallReply;
    }

    const asksAboutMemory =
      !finalReply &&
      /\b(what do you know about me|what have you learned|what do you remember|my interests|my personality)\b/i.test(
        lower
      );

    if (finalReply) {
      // Already handled by past recall
    } else if (asksAboutMemory) {
      const notes = Array.from(this.learnedNotes.values());
      const allTraits = Array.from(new Set([...personalization.learnedTraits, ...notes]));
      const recentQuestions = [
        ...pastMemories.map((p) => p.question),
        ...this.buildQaPairsFromMessages(messages).map((p) => p.question),
      ]
        .filter(Boolean)
        .slice(-4);

      if (
        personalization.interests.length === 0 &&
        allTraits.length === 0 &&
        recentQuestions.length === 0
      ) {
        finalReply = `We're still getting to know each other! As we talk more, I'll naturally remember your past questions, topics you enjoy, and how you like things explained.`;
      } else {
        const lines: string[] = [`Here's what I remember from our chats so far:`];
        if (personalization.interests.length > 0) {
          lines.push(`- **Things you're into**: ${personalization.interests.join(', ')}`);
        }
        if (allTraits.length > 0) {
          lines.push(`- **Notes you've shared**: ${allTraits.join('; ')}`);
        }
        if (recentQuestions.length > 0) {
          lines.push(`- **Recent questions you've asked**: ${recentQuestions.map((q) => `"${q.slice(0, 70)}"`).join(', ')}`);
        }
        lines.push(`You can edit or clear your profile preferences anytime in Settings.`);
        finalReply = lines.join('\n\n');
      }
    } else if (learnedDetail && /^(?:please\s+)?remember\b/i.test(lower)) {
      finalReply = pickFresh(
        [
          `Got it—I'll keep **${learnedDetail}** in mind.`,
          `Noted! I'll remember **${learnedDetail}** as we keep chatting.`,
        ],
        seed,
        recentAssistantText
      );
    } else {
      const smallTalk = this.handleHumanConversation(lower, personalization, seed, recentAssistantText);
      if (smallTalk) {
        finalReply = smallTalk;
      } else {
        const factReply = this.tryFactsAndUtilities(lastUserMessage, seed, recentAssistantText);
        if (factReply) {
          finalReply = factReply;
        } else {
          const mathReply = this.tryMathOrConversion(lastUserMessage);
          if (mathReply) {
            finalReply = mathReply;
          } else {
            const mindCtx: MindThoughtContext = {
              userMessage: lastUserMessage,
              previousUserMessage: prevUserTurn,
              previousAssistantMessage: previousAssistantText,
              matchedTopic: this.rankKnowledgeTopics(lastUserMessage)[0]?.topic,
              recentTopics: [],
              toneStyle: personalization.toneStyle,
              responseLength: personalization.responseLength,
              seed,
              recentAssistantText,
            };
            const mindReply =
              this.mind.trySelfAndMindReply(mindCtx) ||
              this.mind.trySparringOrFollowUp(mindCtx) ||
              this.mind.tryCuriosityReply(mindCtx) ||
              this.mind.tryDecisionOrDilemma(mindCtx) ||
              this.mind.tryHypotheticalOrOpinion(mindCtx);

            if (mindReply) {
              finalReply = mindReply;
            } else {
            const creativeReply = this.handleCreativeWriting(
              lastUserMessage,
              seed,
              recentAssistantText,
              isConcise
            );
            if (creativeReply) {
              finalReply = creativeReply;
            } else {
            const compareReply = this.handleComparison(
              lastUserMessage,
              personalization,
              seed,
              recentAssistantText
            );
            if (compareReply) {
              finalReply = compareReply;
            } else {
              const isListQuery = this.isListOrEnumQuery(lower);
              const wantsExplanationOnly =
                (isListQuery && !/\b(code|coding|script|function|snippet|program|implement)\b/i.test(lower)) ||
                (/^(?:what is|what's|whats|who is|who was|when did|when was|where is|where are|explain|how does|how do|how many|why is|why does|why do|tell me about|what sort|what kind|which)\b/i.test(
                  lower
                ) &&
                !/\b(code|coding|script|function|snippet|example code|program|implement|write|build|make|create|python|javascript|typescript|react|html|css|sql|rust|java|bash)\b/i.test(
                  lower
                ));

              const codeReply = wantsExplanationOnly
                ? null
                : synthesizeCodeReply(
                    lastUserMessage,
                    previousAssistantText,
                    seed,
                    isConcise
                  );
              if (codeReply) {
                const blocks = [
                  codeReply.intro,
                  `\`\`\`${codeReply.fenceLang}\n${codeReply.code}\n\`\`\``,
                ];
                if (codeReply.extraBlock) {
                  blocks.push(`\`\`\`${codeReply.extraBlock.fenceLang}\n${codeReply.extraBlock.code}\n\`\`\``);
                }
                if (codeReply.outro) {
                  blocks.push(codeReply.outro);
                }
                finalReply = blocks.join('\n\n');
              } else {
                const followUpPattern =
                  /^(?:tell me more|more|go deeper|explain(?: that| it)?|why\??|how\??|really\??|how come\??|continue|elaborate|simpler|make it simpler|give me an example|example|what else\??)[!.\s]*$/i;
                const isFollowUp = followUpPattern.test(lower);

                const rootUserTurn = isFollowUp
                  ? [...messages]
                      .slice(0, -1)
                      .reverse()
                      .find(
                        (m) =>
                          m.role === 'user' &&
                          !followUpPattern.test(this.correctTypos(m.content).corrected.trim().toLowerCase())
                      )?.content
                  : prevUserTurn;

                const searchQuery =
                  isFollowUp && rootUserTurn
                    ? `${this.correctTypos(rootUserTurn).corrected} ${lastUserMessage}`
                    : lastUserMessage;

                // Prefer custom-trained corpus chunks if the user trained custom knowledge in Model Studio
                if (this.hasCustomTrainedCorpus) {
                  const customMatches = this.rankChunks(searchQuery);
                  if (customMatches.length > 0) {
                    const top = customMatches[0].chunk;
                    finalReply = isDetailed && customMatches[1]
                      ? `${top.text}\n\n${customMatches[1].chunk.text}`
                      : top.text;
                  }
                }

                if (!finalReply) {
                  const topicMatches = this.rankKnowledgeTopics(searchQuery);
                  if (topicMatches.length > 0) {
                    finalReply = this.composeHumanTopicReply(
                      topicMatches[0].topic,
                      lastUserMessage,
                      personalization,
                      seed,
                      recentAssistantText,
                      isFollowUp
                    );
                  } else if (learnedDetail) {
                    finalReply = pickFresh(
                      [
                        `Oh nice—I'll remember that **${learnedDetail}**. What got you into that?`,
                        `Cool, I'll keep **${learnedDetail}** in mind. What are you working on with it lately?`,
                      ],
                      seed,
                      recentAssistantText
                    );
                  } else if (/\b(brainstorm|give me ideas|project ideas|startup ideas|app ideas|content ideas)\b/i.test(lower)) {
                    const words = normalizeWords(lastUserMessage).slice(0, 3).join(' ');
                    finalReply = [
                      `If I were brainstorming ${words || 'this'} from scratch, here's how I'd narrow it down:`,
                      '',
                      `1. **Pick the smallest version worth testing**: Don't try to solve the whole thing at once—get one tiny piece working or written first.`,
                      `2. **Work backward from the person at the end**: Ask what actually feels useful or interesting to read, click, or experience.`,
                      `3. **Share or test early**: You'll learn more from one rough attempt than from over-planning.`,
                      '',
                      `Tell me a little more context (who it's for, or what constraints you have) and I'll throw out some concrete ideas.`,
                    ].join('\n');
                  } else {
                    finalReply = pickFresh(
                      [
                        `I want to make sure I answer what you're actually after—could you share a touch more context or give me an example of what you mean?`,
                        `I'm not 100% sure I follow the exact angle you want there. Are you looking for a quick explanation, step-by-step help, or code/writing for it?`,
                        `Give me a sentence or two more about what you're trying to do, and we'll figure it out together.`,
                      ],
                      seed,
                      recentAssistantText
                    );
                  }
                }
              }
            }
            }
            }
          }
        }
      }
    }

    this.recordTurn(rawLastUserMessage, finalReply);

    const tokens = tokenize(finalReply);
    const approxTokens = Math.min(maxTokens, tokens.length);
    const topPredictions = this.predictNextTokens(lastUserMessage, temperature, 4);

    return {
      text: finalReply,
      tokenCount: approxTokens,
      adaptedFor: adaptedFor.slice(0, 6),
      topPredictions,
      webSearched: false,
    };
  }

  public async generateReplyAsync(
    messages: ChatTurn[],
    personalization: PersonalizationContext,
    temperature = 0.7,
    maxTokens = 640,
    options?: {
      allowWebSearch?: boolean;
      pastMemories?: PastMemoryItem[];
      imageMode?: boolean;
      onStatus?: (status: string) => void;
      signal?: AbortSignal;
    }
  ): Promise<GenerationResult> {
    const rawLastUserMessage =
      [...messages].reverse().find((m) => m.role === 'user')?.content.trim() ?? '';

    // 1. Handle explicit translation requests like "translate X to Japanese" / "how do you say X in Spanish"
    const transIntent = detectExplicitTranslationRequest(rawLastUserMessage);
    if (transIntent) {
      const translated = await translateText(transIntent.sourceText, 'auto', transIntent.targetLang);
      const pronLine =
        translated.pronunciation &&
        translated.pronunciation.toLowerCase() !== translated.translated.toLowerCase()
          ? ` *(${translated.pronunciation})*`
          : '';
      const replyText = `In **${transIntent.targetName}**, *"${transIntent.sourceText}"* is:\n\n**${translated.translated}**${pronLine}`;
      this.recordTurn(rawLastUserMessage, replyText);
      return {
        text: replyText,
        tokenCount: Math.min(maxTokens, tokenize(replyText).length),
        adaptedFor: personalization.toneStyle ? [personalization.toneStyle] : [],
        topPredictions: this.predictNextTokens(rawLastUserMessage, temperature, 4),
        webSearched: false,
      };
    }

    // 2. Detect explicit reply-language instruction ("answer in Spanish: ...") and incoming language
    const { targetLang: explicitReplyLang, cleanedPrompt } =
      extractRequestedReplyLanguage(rawLastUserMessage);
    const localLangHint = detectLanguageScriptOrHint(cleanedPrompt);

    // Check previous user turn language for short ambiguous follow-ups
    const prevUserMsg = [...messages].reverse().find((m, idx) => idx > 0 && m.role === 'user')?.content;
    const prevLangHint = prevUserMsg ? detectLanguageScriptOrHint(prevUserMsg) : 'en';
    const isShortAmbiguous =
      cleanedPrompt.split(/\s+/).length <= 3 &&
      !/\b(what|how|why|when|where|who|explain|draw|write|code|help|yes|no|thanks|hello|hi)\b/i.test(
        cleanedPrompt
      );

    let inputLang = localLangHint;
    if (inputLang === 'en' && prevLangHint !== 'en' && isShortAmbiguous) {
      inputLang = prevLangHint;
    }

    // Fast path for native non-English greetings & thanks
    if (inputLang !== 'en') {
      const nativeSmallTalk = handleNativeSmallTalk(cleanedPrompt, inputLang);
      if (nativeSmallTalk) {
        const finalSmallTalk =
          explicitReplyLang && explicitReplyLang !== inputLang
            ? await translateMarkdown(nativeSmallTalk, inputLang, explicitReplyLang)
            : nativeSmallTalk;
        this.recordTurn(rawLastUserMessage, finalSmallTalk);
        return {
          text: finalSmallTalk,
          tokenCount: Math.min(maxTokens, tokenize(finalSmallTalk).length),
          adaptedFor: personalization.toneStyle ? [personalization.toneStyle] : [],
          topPredictions: [],
          webSearched: false,
        };
      }
    }

    // Translate incoming non-English query cleanly to English for deep reasoning, knowledge, web search & image prompts
    let workingMessages = messages;
    let detectedLang = inputLang;

    const needsInputTranslation =
      inputLang !== 'en' || (/[^\x00-\x7F]/.test(cleanedPrompt) && !/```/.test(cleanedPrompt));

    if (needsInputTranslation) {
      const translatedInput = await translateText(
        cleanedPrompt,
        inputLang !== 'en' ? inputLang : 'auto',
        'en'
      );
      if (
        translatedInput.detectedSourceLang &&
        translatedInput.detectedSourceLang !== 'en'
      ) {
        detectedLang = translatedInput.detectedSourceLang;
      }
      if (translatedInput.translated && translatedInput.translated !== cleanedPrompt) {
        workingMessages = messages.map((m, idx) =>
          idx === messages.length - 1 && m.role === 'user'
            ? { ...m, content: translatedInput.translated }
            : m
        );
      }
    } else if (explicitReplyLang && cleanedPrompt !== rawLastUserMessage) {
      workingMessages = messages.map((m, idx) =>
        idx === messages.length - 1 && m.role === 'user'
          ? { ...m, content: cleanedPrompt }
          : m
      );
    }

    const coreResult = await this.generateEnglishCoreReply(
      workingMessages,
      personalization,
      temperature,
      maxTokens,
      options
    );

    const outputLang =
      explicitReplyLang || (detectedLang !== 'en' ? detectedLang : 'en');

    if (outputLang !== 'en') {
      const langLabel = getLanguageName(outputLang);
      if (coreResult.imageGenerated) {
        options?.onStatus?.(`Translating reply to ${langLabel}...`);
      }
      const localizedText = await translateMarkdown(coreResult.text, 'en', outputLang);
      this.recordTurn(rawLastUserMessage, localizedText);
      return {
        ...coreResult,
        text: localizedText,
        tokenCount: Math.min(maxTokens, tokenize(localizedText).length),
      };
    }

    return coreResult;
  }

  private async runWebSearchAndLearn(
    query: string,
    rawQuery: string,
    personalization: PersonalizationContext,
    seed: number,
    temperature: number,
    maxTokens: number,
    onStatus?: (status: string) => void
  ): Promise<GenerationResult | null> {
    onStatus?.('Searching the web...');
    const searchRes = await performWebSearch(query);
    const composed = this.composeWebAnswer(searchRes, personalization, seed);
    if (!composed) return null;

    this.recordTurn(rawQuery, composed.text);
    const saved = this.knowledgeStore.saveLearnedFact({
      query,
      answer: composed.text,
      sources: composed.sources,
      isTimeSensitive: isTimeSensitiveQuery(query.toLowerCase()),
    });
    if (saved) {
      this.ingestLearnedEntry(saved);
    }

    const tokens = tokenize(composed.text);
    return {
      text: composed.text,
      tokenCount: Math.min(maxTokens, tokens.length),
      adaptedFor: personalization.toneStyle ? [personalization.toneStyle] : [],
      topPredictions: this.predictNextTokens(query, temperature, 4),
      webSearched: true,
      learnedEntry: saved ?? undefined,
    };
  }

  private async generateEnglishCoreReply(
    messages: ChatTurn[],
    personalization: PersonalizationContext,
    temperature = 0.7,
    maxTokens = 640,
    options?: {
      allowWebSearch?: boolean;
      pastMemories?: PastMemoryItem[];
      imageMode?: boolean;
      onStatus?: (status: string) => void;
      signal?: AbortSignal;
    }
  ): Promise<GenerationResult> {
    const allowWebSearch = options?.allowWebSearch !== false;
    const pastMemories = options?.pastMemories ?? [];
    const rawLastUserMessage =
      [...messages].reverse().find((m) => m.role === 'user')?.content.trim() ?? '';
    const { corrected: lastUserMessage } = this.correctTypos(rawLastUserMessage);
    const lower = lastUserMessage.toLowerCase();
    const seed = hashText(lower) + messages.length * 17;
    const recentAssistantText = messages
      .filter((m) => m.role === 'assistant')
      .slice(-3)
      .map((m) => m.content)
      .join('\n');

    // 1. Past question/reply recall BEFORE web search so "what did I ask?" stays conversational & accurate
    const recallAnswer = this.handlePastRecall(
      lastUserMessage,
      messages,
      pastMemories,
      seed,
      recentAssistantText
    );
    if (recallAnswer) {
      const tokens = tokenize(recallAnswer);
      return {
        text: recallAnswer,
        tokenCount: Math.min(maxTokens, tokens.length),
        adaptedFor: personalization.toneStyle ? [personalization.toneStyle] : [],
        topPredictions: this.predictNextTokens(lastUserMessage, temperature, 4),
        webSearched: false,
      };
    }

    // 2. Picture generation requests (or Image Mode)
    const imageIntent = detectImageRequest(
      rawLastUserMessage,
      messages,
      Boolean(options?.imageMode)
    );
    if (imageIntent) {
      options?.onStatus?.(`Creating picture: "${imageIntent.prompt.slice(0, 60)}"...`);
      try {
        const img = await generatePicture(imageIntent.prompt, options?.onStatus, options?.signal);
        const safeAlt = img.alt.replace(/[\[\]()]/g, '').trim() || 'Generated picture';
        const intro = pickFresh(
          [
            `Here’s the picture of **${safeAlt}**:`,
            `I generated **${safeAlt}** for you:`,
            `Here you go—**${safeAlt}**:`,
          ],
          seed,
          recentAssistantText
        );
        const outro = `Want me to draw another version, tweak a detail, or try a different style (like watercolor, anime, or pixel art)?`;

        const replyText = [intro, `![${safeAlt}](${img.url})`, outro].join('\n\n');
        this.recordTurn(rawLastUserMessage, replyText);
        const tokens = tokenize(replyText);
        return {
          text: replyText,
          tokenCount: Math.min(maxTokens, tokens.length),
          adaptedFor: personalization.toneStyle ? [personalization.toneStyle] : [],
          topPredictions: this.predictNextTokens(lastUserMessage, temperature, 4),
          webSearched: false,
          imageGenerated: true,
        };
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          throw err;
        }
        const failText = `I couldn't reach the image generator right now to create **${imageIntent.prompt}**. Click **Retry** in a moment and I'll generate it for you.`;
        return {
          text: failText,
          tokenCount: tokenize(failText).length,
          adaptedFor: personalization.toneStyle ? [personalization.toneStyle] : [],
          topPredictions: this.predictNextTokens(lastUserMessage, temperature, 4),
          webSearched: false,
          imageGenerated: false,
        };
      }
    }

    // 3. Conversational greetings / small-talk / memory checks
    const fastSmallTalk = this.handleHumanConversation(lower, personalization, seed, recentAssistantText);
    if (fastSmallTalk) {
      return this.generateReply(messages, personalization, temperature, maxTokens, pastMemories);
    }

    // 4. Check shared web-learned knowledge store (self-improved from prior web searches by any user)
    const learnedMatch = this.knowledgeStore.findMatch(lastUserMessage);
    const isLiveOrLatest =
      this.isLiveOrLatestWebQuery(lower) ||
      this.isLiveOrLatestWebQuery(rawLastUserMessage.toLowerCase());

    if (learnedMatch && !learnedMatch.isStale) {
      this.recordTurn(rawLastUserMessage, learnedMatch.entry.answer);
      const tokens = tokenize(learnedMatch.entry.answer);
      return {
        text: learnedMatch.entry.answer,
        tokenCount: Math.min(maxTokens, tokens.length),
        adaptedFor: personalization.toneStyle ? [personalization.toneStyle] : [],
        topPredictions: this.predictNextTokens(lastUserMessage, temperature, 4),
        webSearched: false,
      };
    }

    // 5. If query explicitly asks for live info, news, latest facts, or current events, search the web right away
    if (allowWebSearch && isLiveOrLatest) {
      const liveRes = await this.runWebSearchAndLearn(
        lastUserMessage,
        rawLastUserMessage,
        personalization,
        seed,
        temperature,
        maxTokens,
        options?.onStatus
      );
      if (liveRes) return liveRes;
    }

    // 6. Fast local exact handlers (time/date, capitals, lists, quick facts, math/conversions, MindEngine)
    const prevAssistant = [...messages].reverse().find((m) => m.role === 'assistant')?.content;
    const prevUser = [...messages].reverse().find((m, idx) => idx > 0 && m.role === 'user')?.content;
    const mindCtx: MindThoughtContext = {
      userMessage: lastUserMessage,
      previousUserMessage: prevUser,
      previousAssistantMessage: prevAssistant,
      matchedTopic: this.rankKnowledgeTopics(lastUserMessage)[0]?.topic,
      recentTopics: [],
      toneStyle: personalization.toneStyle,
      responseLength: personalization.responseLength,
      seed,
      recentAssistantText,
    };

    const fastFact = this.tryFactsAndUtilities(lastUserMessage, seed, recentAssistantText);
    const fastMath = !fastFact ? this.tryMathOrConversion(lastUserMessage) : null;
    const fastMind =
      !fastFact && !fastMath
        ? this.mind.trySelfAndMindReply(mindCtx) ||
          this.mind.trySparringOrFollowUp(mindCtx) ||
          this.mind.tryCuriosityReply(mindCtx) ||
          this.mind.tryDecisionOrDilemma(mindCtx) ||
          this.mind.tryHypotheticalOrOpinion(mindCtx)
        : null;

    if (fastFact || fastMath || fastMind) {
      return this.generateReply(messages, personalization, temperature, maxTokens, pastMemories);
    }

    // 7. Specific factual entity queries ("who invented X", "what breed is Y", "population of Z")
    const forceFactualWeb =
      allowWebSearch &&
      (this.isExplicitOrLiveWebQuery(lower) ||
        this.isExplicitOrLiveWebQuery(rawLastUserMessage.toLowerCase()));

    if (forceFactualWeb) {
      const factualRes = await this.runWebSearchAndLearn(
        lastUserMessage,
        rawLastUserMessage,
        personalization,
        seed,
        temperature,
        maxTokens,
        options?.onStatus
      );
      if (factualRes) return factualRes;
    }

    const localResult = this.generateReply(
      messages,
      personalization,
      temperature,
      maxTokens,
      pastMemories
    );

    // 8. Anything the AI doesn't know locally -> automatically search the web & learn from the result
    const isGenericFallback =
      localResult.text.includes("could you share a touch more context") ||
      localResult.text.includes("I'm not 100% sure I follow the exact angle") ||
      localResult.text.includes("Give me a sentence or two more");

    if (allowWebSearch && (isGenericFallback || forceFactualWeb || isLiveOrLatest)) {
      const fallbackWebRes = await this.runWebSearchAndLearn(
        lastUserMessage,
        rawLastUserMessage,
        personalization,
        seed,
        temperature,
        maxTokens,
        options?.onStatus
      );
      if (fallbackWebRes) return fallbackWebRes;

      const noHit =
        `I searched the web for that, but didn't find a clear, directly relevant answer. Could you try rephrasing with a couple more specific keywords?`;
      return {
        ...localResult,
        text: noHit,
        tokenCount: tokenize(noHit).length,
        webSearched: true,
      };
    }

    return localResult;
  }
}
