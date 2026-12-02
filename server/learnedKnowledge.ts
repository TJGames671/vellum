import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_DIR = path.join(__dirname, 'data');
const STORE_FILE = path.join(STORE_DIR, 'learned-knowledge.json');

export interface LearnedKnowledgeEntry {
  id: string;
  query: string;
  normalizedQuery: string;
  answer: string;
  keywords: string[];
  sources: string[];
  isTimeSensitive: boolean;
  learnedAt: string;
}

const QUERY_FILLER_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have',
  'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
  'can', 'may', 'might', 'this', 'that', 'these', 'those', 'it', 'its',
  'i', 'you', 'me', 'my', 'your', 'we', 'our', 'they', 'their',
  'what', 'whats', 'which', 'who', 'whom', 'when', 'where', 'why', 'how',
  'tell', 'give', 'show', 'explain', 'define', 'describe', 'find', 'search',
  'look', 'google', 'check', 'online', 'please', 'pls', 'about', 'from',
  'list', 'name', 'mention', 'examples', 'example', 'some', 'many', 'much',
  'latest', 'recent', 'recently', 'current', 'currently', 'today', 'now',
]);

export function isTimeSensitiveQuery(lower: string): boolean {
  return /\b(weather|forecast|temperature|stock price|share price|market cap|bitcoin|btc|ethereum|crypto|exchange rate|price of|news|headlines|breaking|latest|trending|today|tonight|this week|this month|this year|right now|currently|live score|score of|who won|standings|box office|billboard|current president|current ceo|prime minister|election|2025|2026|2027)\b/i.test(
    lower
  );
}

export function normalizeKnowledgeQuery(raw: string): string {
  return raw
    .toLowerCase()
    .replace(
      /^(?:can you\s+|please\s+|could you\s+)?(?:search(?:\s+the\s+web)?(?:\s+for)?|look\s+up|google|find(?:\s+online|\s+out)?|check(?:\s+online)?)\s+/i,
      ''
    )
    .replace(/[^\p{L}\p{N}\s_-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);
}

export function extractSubjectKeywords(text: string, limit = 16): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && w.length <= 64 && !QUERY_FILLER_WORDS.has(w));
  return Array.from(new Set(words)).slice(0, limit);
}

export function makeKnowledgeId(normalizedQuery: string): string {
  let h1 = 2166136261;
  let h2 = 3735928559;
  for (let i = 0; i < normalizedQuery.length; i++) {
    const ch = normalizedQuery.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 16777619);
    h2 = Math.imul(h2 ^ (ch + i), 2654435761);
  }
  const hex1 = (h1 >>> 0).toString(36);
  const hex2 = (h2 >>> 0).toString(36);
  return `k_${hex1}_${hex2}`;
}

export function cleanLearnedAnswer(rawAnswer: string): string {
  return rawAnswer
    .replace(/^(?:From what I found online,\s*|Here’s what turned up:\s*|Here's what turned up:\s*)/i, '')
    .trim()
    .slice(0, 6000);
}

export class LearnedKnowledgeStore {
  private entries = new Map<string, LearnedKnowledgeEntry>();
  private maxEntries = 500;

  constructor() {
    this.loadFromDisk();
  }

  private loadFromDisk(): void {
    try {
      if (!fs.existsSync(STORE_FILE)) return;
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return;
      for (const item of parsed) {
        const sanitized = this.sanitizeEntry(item);
        if (sanitized) {
          this.entries.set(sanitized.id, sanitized);
        }
      }
    } catch {
      // Ignore corrupt/missing disk cache
    }
  }

  private saveToDisk(): void {
    try {
      if (!fs.existsSync(STORE_DIR)) {
        fs.mkdirSync(STORE_DIR, { recursive: true });
      }
      const list = this.getAllEntries(this.maxEntries);
      fs.writeFileSync(STORE_FILE, JSON.stringify(list, null, 2), 'utf-8');
    } catch {
      // Non-fatal if filesystem is read-only
    }
  }

  private sanitizeEntry(raw: unknown): LearnedKnowledgeEntry | null {
    if (!raw || typeof raw !== 'object') return null;
    const obj = raw as Record<string, unknown>;
    const query = typeof obj.query === 'string' ? obj.query.trim().slice(0, 300) : '';
    const answer = typeof obj.answer === 'string' ? obj.answer.trim().slice(0, 6000) : '';
    if (!query || !answer) return null;

    const normalizedQuery =
      typeof obj.normalizedQuery === 'string' && obj.normalizedQuery.trim().length > 0
        ? normalizeKnowledgeQuery(obj.normalizedQuery)
        : normalizeKnowledgeQuery(query);
    if (!normalizedQuery) return null;

    const id =
      typeof obj.id === 'string' && /^[a-zA-Z0-9_-]{3,128}$/.test(obj.id)
        ? obj.id
        : makeKnowledgeId(normalizedQuery);

    const keywords = Array.isArray(obj.keywords)
      ? obj.keywords
          .filter((k): k is string => typeof k === 'string' && k.trim().length > 0)
          .map((k) => k.trim().slice(0, 64))
          .slice(0, 16)
      : extractSubjectKeywords(normalizedQuery);

    const sources = Array.isArray(obj.sources)
      ? obj.sources
          .filter((s): s is string => typeof s === 'string' && /^https?:\/\//i.test(s))
          .map((s) => s.slice(0, 500))
          .slice(0, 5)
      : [];

    const isTimeSensitive =
      typeof obj.isTimeSensitive === 'boolean'
        ? obj.isTimeSensitive
        : isTimeSensitiveQuery(normalizedQuery);

    const learnedAt =
      typeof obj.learnedAt === 'string' && !Number.isNaN(Date.parse(obj.learnedAt))
        ? obj.learnedAt
        : new Date().toISOString();

    return {
      id,
      query,
      normalizedQuery,
      answer,
      keywords: keywords.length > 0 ? keywords : extractSubjectKeywords(normalizedQuery),
      sources,
      isTimeSensitive,
      learnedAt,
    };
  }

  public getAllEntries(limit = 100): LearnedKnowledgeEntry[] {
    return Array.from(this.entries.values())
      .sort((a, b) => Date.parse(b.learnedAt) - Date.parse(a.learnedAt))
      .slice(0, limit);
  }

  public getCount(): number {
    return this.entries.size;
  }

  public saveLearnedFact(params: {
    query: string;
    answer: string;
    sources?: string[];
    isTimeSensitive?: boolean;
  }): LearnedKnowledgeEntry | null {
    const cleanQ = params.query.trim().slice(0, 300);
    const normalizedQuery = normalizeKnowledgeQuery(cleanQ);
    const cleanedAnswer = cleanLearnedAnswer(params.answer);
    if (!normalizedQuery || cleanedAnswer.length < 15) return null;

    const id = makeKnowledgeId(normalizedQuery);
    const keywords = extractSubjectKeywords(normalizedQuery, 16);
    const sources = (params.sources ?? [])
      .filter((s) => /^https?:\/\//i.test(s))
      .map((s) => s.slice(0, 500))
      .slice(0, 5);
    const isTimeSensitive =
      typeof params.isTimeSensitive === 'boolean'
        ? params.isTimeSensitive
        : isTimeSensitiveQuery(normalizedQuery);

    const entry: LearnedKnowledgeEntry = {
      id,
      query: cleanQ,
      normalizedQuery,
      answer: cleanedAnswer,
      keywords,
      sources,
      isTimeSensitive,
      learnedAt: new Date().toISOString(),
    };

    this.entries.set(id, entry);
    if (this.entries.size > this.maxEntries) {
      const oldest = this.getAllEntries(this.entries.size).slice(this.maxEntries);
      for (const item of oldest) {
        this.entries.delete(item.id);
      }
    }
    this.saveToDisk();
    return entry;
  }

  public mergeExternalEntries(rawEntries: unknown[]): LearnedKnowledgeEntry[] {
    const newlyAddedOrUpdated: LearnedKnowledgeEntry[] = [];
    for (const raw of rawEntries) {
      const sanitized = this.sanitizeEntry(raw);
      if (!sanitized) continue;
      const existing = this.entries.get(sanitized.id);
      if (!existing || Date.parse(sanitized.learnedAt) > Date.parse(existing.learnedAt)) {
        this.entries.set(sanitized.id, sanitized);
        newlyAddedOrUpdated.push(sanitized);
      }
    }
    if (newlyAddedOrUpdated.length > 0) {
      this.saveToDisk();
    }
    return newlyAddedOrUpdated;
  }

  public findMatch(rawQuery: string): { entry: LearnedKnowledgeEntry; isStale: boolean } | null {
    const normalized = normalizeKnowledgeQuery(rawQuery);
    if (!normalized) return null;

    const now = Date.now();
    const TIME_SENSITIVE_TTL_MS = 20 * 60 * 1000; // Refresh live weather/news/prices every 20 minutes

    // 1. Exact normalized query match
    const exactId = makeKnowledgeId(normalized);
    const exact = this.entries.get(exactId);
    if (exact) {
      const ageMs = now - Date.parse(exact.learnedAt);
      const isStale = exact.isTimeSensitive && ageMs > TIME_SENSITIVE_TTL_MS;
      return { entry: exact, isStale };
    }

    // 2. High-precision keyword match for rephrased questions about the same learned fact
    const qSubjects = extractSubjectKeywords(normalized, 16);
    if (qSubjects.length === 0) return null;
    const qSet = new Set(qSubjects);

    let bestEntry: LearnedKnowledgeEntry | null = null;
    let bestScore = 0;

    for (const entry of this.entries.values()) {
      const eSubjects =
        entry.keywords.length > 0 ? entry.keywords : extractSubjectKeywords(entry.normalizedQuery, 16);
      if (eSubjects.length === 0) continue;

      let hits = 0;
      for (const kw of qSet) {
        if (eSubjects.includes(kw)) hits += 1;
      }
      if (hits === 0) continue;

      const qCoverage = hits / qSubjects.length;
      const eCoverage = hits / eSubjects.length;

      // Require bidirectional high coverage so unrelated questions never collide
      const passes =
        qSubjects.length <= 2
          ? qCoverage === 1 && eCoverage >= 0.66
          : qCoverage >= 0.75 && eCoverage >= 0.65;

      if (!passes) continue;

      const score = (qCoverage + eCoverage) / 2;
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }

    if (!bestEntry) return null;
    const ageMs = now - Date.parse(bestEntry.learnedAt);
    const isStale = bestEntry.isTimeSensitive && ageMs > TIME_SENSITIVE_TTL_MS;
    return { entry: bestEntry, isStale };
  }
}
