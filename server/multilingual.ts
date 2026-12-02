export interface LanguageMeta {
  code: string;
  name: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська' },
  { code: 'zh-CN', name: 'Chinese', nativeName: '中文' },
  { code: 'zh-TW', name: 'Traditional Chinese', nativeName: '繁體中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska' },
  { code: 'fil', name: 'Filipino', nativeName: 'Filipino' },
];

const LANGUAGE_ALIASES: Record<string, string> = {
  english: 'en',
  inglés: 'es',
  spanish: 'es',
  español: 'es',
  espanol: 'es',
  castellano: 'es',
  french: 'fr',
  français: 'fr',
  francais: 'fr',
  german: 'de',
  deutsch: 'de',
  portuguese: 'pt',
  português: 'pt',
  portugues: 'pt',
  italian: 'it',
  italiano: 'it',
  dutch: 'nl',
  nederlands: 'nl',
  russian: 'ru',
  русский: 'ru',
  ukrainian: 'uk',
  chinese: 'zh-CN',
  mandarin: 'zh-CN',
  'simplified chinese': 'zh-CN',
  'traditional chinese': 'zh-TW',
  cantonese: 'zh-TW',
  japanese: 'ja',
  nihongo: 'ja',
  korean: 'ko',
  hangul: 'ko',
  arabic: 'ar',
  hindi: 'hi',
  bengali: 'bn',
  urdu: 'ur',
  turkish: 'tr',
  turkce: 'tr',
  türkçe: 'tr',
  vietnamese: 'vi',
  tieng: 'vi',
  indonesian: 'id',
  bahasa: 'id',
  malay: 'ms',
  thai: 'th',
  polish: 'pl',
  polski: 'pl',
  swedish: 'sv',
  svenska: 'sv',
  filipino: 'fil',
  tagalog: 'fil',
  greek: 'el',
  hebrew: 'he',
  persian: 'fa',
  farsi: 'fa',
  swahili: 'sw',
};

export function getLanguageName(code: string): string {
  const found = SUPPORTED_LANGUAGES.find(
    (l) => l.code.toLowerCase() === code.toLowerCase()
  );
  if (found) return found.name;
  for (const [alias, c] of Object.entries(LANGUAGE_ALIASES)) {
    if (c.toLowerCase() === code.toLowerCase()) {
      return alias.charAt(0).toUpperCase() + alias.slice(1);
    }
  }
  return code;
}

const LATIN_LANG_PATTERNS: Array<{ code: string; rx: RegExp }> = [
  {
    code: 'es',
    rx: /[¿¡ñáéíóúü]|\b(hola|buenos días|buenas tardes|buenas noches|gracias|por favor|qué es|que es|cómo|como funciona|por qué|dónde|cuándo|quién|necesito|puedes|explícame|explicame|dibuja|genera una imagen|háblame|hablame|cual es|cuál es|además|también|perdón|amigo|idioma|idiomas|español)\b/i,
  },
  {
    code: 'fr',
    rx: /[çœæàâèêëîïôùûü]|\b(bonjour|salut|bonsoir|merci|s'il vous plaît|s'il te plaît|comment|pourquoi|qu'est-ce que|explique|explique-moi|dessine|génère|pouvez-vous|peux-tu|avec|dans|pour|est-ce que|français|francais|langue|langues)\b/i,
  },
  {
    code: 'de',
    rx: /[ßäöü]|\b(hallo|guten tag|guten morgen|danke|bitte|was ist|wie funktioniert|warum|erkläre|erklare|kannst du|zeichne|erstelle ein bild|warum ist|nicht|und|oder|deutsch|sprache|sprachen)\b/i,
  },
  {
    code: 'pt',
    rx: /[ãõçáéíóúâêô]|\b(olá|ola|obrigado|obrigada|por favor|o que é|como funciona|por que|explique|desenhe|gere uma imagem|você|voce|não|nao|também|tambem|português|portugues)\b/i,
  },
  {
    code: 'it',
    rx: /[àèéìíîòóùú]|\b(ciao|buongiorno|buonasera|grazie|per favore|che cos'è|cos'è|come funziona|perché|perche|spiega|disegna|puoi|italiano)\b/i,
  },
  {
    code: 'vi',
    rx: /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳýỵỷỹ]|\b(xin chào|cảm ơn|làm thế nào|tại sao|giải thích|vẽ|tiếng việt)\b/i,
  },
  {
    code: 'tr',
    rx: /[ğışçöü]|\b(merhaba|teşekkürler|teşekkür|nasıl|nedir|neden|açıkla|çiz|türkçe)\b/i,
  },
  {
    code: 'pl',
    rx: /[ąćęłńóśźż]|\b(cześć|dzień dobry|dziękuję|proszę|co to jest|jak działa|dlaczego|wyjaśnij|narysuj|polski)\b/i,
  },
  {
    code: 'nl',
    rx: /\b(hallo|goedemorgen|dank je|dankjewel|alstublieft|wat is|hoe werkt|waarom|leg uit|teken|nederlands)\b/i,
  },
  {
    code: 'id',
    rx: /\b(halo|selamat pagi|terima kasih|tolong|apa itu|bagaimana cara|mengapa|jelaskan|gambar|buatkan gambar|bahasa indonesia)\b/i,
  },
  {
    code: 'fil',
    rx: /\b(kumusta|kamusta|salamat|paano|bakit|ano ang|ipaliwanag|gumuhit|tagalog)\b/i,
  },
  {
    code: 'sv',
    rx: /[åäö]|\b(hej|god morgon|tack|varför|hur fungerar|vad är|förklara|rita|svenska)\b/i,
  },
];

export function detectLanguageScriptOrHint(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return 'en';

  // Non-Latin Unicode script checks (fast & zero ambiguity)
  if (/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/.test(trimmed)) return 'ko';
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(trimmed)) return 'ja';
  if (/[\u4E00-\u9FFF]/.test(trimmed)) {
    // Check common Traditional-only characters lightly; default zh-CN
    if (/[繁體語言國學畫寫請謝嗎這裏們為什麼]/.test(trimmed)) return 'zh-TW';
    return 'zh-CN';
  }
  if (/[\u0400-\u04FF]/.test(trimmed)) {
    if (/[іїєґ]/i.test(trimmed)) return 'uk';
    return 'ru';
  }
  if (/[\u0600-\u06FF]/.test(trimmed)) {
    if (/[ٹڈڑںےھ]/.test(trimmed)) return 'ur';
    return 'ar';
  }
  if (/[\u0900-\u097F]/.test(trimmed)) return 'hi';
  if (/[\u0980-\u09FF]/.test(trimmed)) return 'bn';
  if (/[\u0E00-\u0E7F]/.test(trimmed)) return 'th';

  // Skip code blocks / heavy code snippets when scoring Latin words
  const withoutCode = trimmed.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]+`/g, ' ');
  let bestCode = 'en';
  let bestHits = 0;

  for (const { code, rx } of LATIN_LANG_PATTERNS) {
    const globalRx = new RegExp(rx.source, 'gi');
    const matches = withoutCode.match(globalRx);
    const hits = matches ? matches.length : 0;
    if (hits > bestHits) {
      bestHits = hits;
      bestCode = code;
    }
  }

  return bestHits >= 1 ? bestCode : 'en';
}

export function resolveLanguageCode(rawName: string): string | null {
  const clean = rawName.toLowerCase().replace(/[^a-z\u00C0-\u024F\s-]/g, '').trim();
  if (!clean) return null;
  if (LANGUAGE_ALIASES[clean]) return LANGUAGE_ALIASES[clean];
  for (const lang of SUPPORTED_LANGUAGES) {
    if (
      lang.code.toLowerCase() === clean ||
      lang.name.toLowerCase() === clean ||
      lang.nativeName.toLowerCase() === clean
    ) {
      return lang.code;
    }
  }
  return null;
}

export interface ExplicitTranslationIntent {
  sourceText: string;
  targetLang: string;
  targetName: string;
}

export function detectExplicitTranslationRequest(text: string): ExplicitTranslationIntent | null {
  const trimmed = text.trim();

  // "translate X to/into Spanish" or "how do you say X in Japanese?"
  const patterns: RegExp[] = [
    /^(?:please\s+|can you\s+|could you\s+)?translate\s+["'“]?([\s\S]+?)["'”]?\s+(?:to|into|in)\s+([a-zA-Z\u00C0-\u024F\s-]+?)[?!.\s]*$/i,
    /^(?:how do you say|how to say|what is)\s+["'“]?([\s\S]+?)["'”]?\s+in\s+([a-zA-Z\u00C0-\u024F\s-]+?)[?!.\s]*$/i,
    /^(?:traducir|traduce)\s+["'“]?([\s\S]+?)["'”]?\s+(?:al|a|en)\s+([a-zA-Z\u00C0-\u024F\s-]+?)[?!.\s]*$/i,
  ];

  for (const rx of patterns) {
    const match = trimmed.match(rx);
    if (match && match[1] && match[2]) {
      const targetCode = resolveLanguageCode(match[2]);
      if (targetCode) {
        return {
          sourceText: match[1].trim(),
          targetLang: targetCode,
          targetName: getLanguageName(targetCode),
        };
      }
    }
  }

  return null;
}

export function extractRequestedReplyLanguage(text: string): {
  targetLang: string | null;
  cleanedPrompt: string;
} {
  const trimmed = text.trim();
  const directiveRx =
    /\b(?:answer|reply|respond|explain|write|speak|talk|chat)\s+(?:to me\s+)?in\s+([a-zA-Z\u00C0-\u024F-]+)\b[:,\s-]*/i;
  const match = trimmed.match(directiveRx);
  if (match && match[1]) {
    const code = resolveLanguageCode(match[1]);
    if (code) {
      const cleaned = trimmed.replace(directiveRx, ' ').replace(/\s+/g, ' ').trim();
      return {
        targetLang: code,
        cleanedPrompt: cleaned.length >= 2 ? cleaned : trimmed,
      };
    }
  }
  return { targetLang: null, cleanedPrompt: trimmed };
}

export function handleNativeSmallTalk(text: string, langCode: string): string | null {
  const lower = text.toLowerCase().replace(/^[¡¿\s]+/, '').trim();
  if (lower.length > 48) return null;

  const isGreeting =
    /^(hola|buenos días|buenas tardes|buenas noches|bonjour|salut|bonsoir|hallo|guten tag|guten morgen|olá|ola|ciao|buongiorno|merhaba|xin chào|halo|cześć|hej|kumusta|kamusta|こんにちは|こんばんは|おはよう|你好|您好|안녕|안녕하세요|مرحبا|أهلا|السلام عليكم|नमस्ते|привет|здравствуйте)[!！?？.。\s]*$/i.test(
      lower
    );

  if (isGreeting) {
    const replies: Record<string, string> = {
      es: '¡Hola! ¿En qué puedo ayudarte hoy?',
      fr: 'Bonjour ! Comment puis-je vous aider aujourd’hui ?',
      de: 'Hallo! Wobei kann ich dir heute helfen?',
      pt: 'Olá! Como posso ajudar você hoje?',
      it: 'Ciao! Come posso aiutarti oggi?',
      nl: 'Hallo! Waarmee kan ik je vandaag helpen?',
      ja: 'こんにちは！今日はどのようなお手伝いができますか？',
      ko: '안녕하세요! 오늘 무엇을 도와드릴까요?',
      'zh-CN': '你好！今天有什么我可以帮你的吗？',
      'zh-TW': '你好！今天有什麼我可以幫你的嗎？',
      ar: 'مرحبًا! كيف يمكنني مساعدتك اليوم؟',
      hi: 'नमस्ते! आज मैं आपकी क्या मदद कर सकता हूँ?',
      ru: 'Привет! Чем я могу помочь тебе сегодня?',
      vi: 'Xin chào! Hôm nay mình có thể giúp gì cho bạn?',
      tr: 'Merhaba! Bugün sana nasıl yardımcı olabilirim?',
      id: 'Halo! Ada yang bisa saya bantu hari ini?',
      pl: 'Cześć! W czym mogę Ci dzisiaj pomóc?',
    };
    if (replies[langCode]) return replies[langCode];
  }

  const isThanks =
    /^(gracias|muchas gracias|merci|merci beaucoup|danke|danke schön|obrigado|obrigada|grazie|dank je|teşekkürler|cảm ơn|terima kasih|dziękuję|ありがとう|ありがとうございます|감사합니다|고마워|谢谢|謝謝|شكرا|धन्यवाद|спасибо)[!！.。\s]*$/i.test(
      lower
    );

  if (isThanks) {
    const replies: Record<string, string> = {
      es: '¡De nada! Avísame si necesitas algo más.',
      fr: 'Avec plaisir ! N’hésite pas si tu as d’autres questions.',
      de: 'Gerne! Sag einfach Bescheid, wenn noch etwas ist.',
      pt: 'De nada! Pode chamar se precisar de mais alguma coisa.',
      it: 'Di niente! Fammi sapere se ti serve altro.',
      nl: 'Graag gedaan! Laat het maar weten als je nog iets nodig hebt.',
      ja: 'どういたしまして！他にも何かあればいつでも聞いてくださいね。',
      ko: '천만에요! 더 궁금한 점이 있으면 언제든 물어보세요.',
      'zh-CN': '不客气！如果还有其他问题，随时告诉我。',
      'zh-TW': '不客氣！如果還有其他問題，隨時告訴我。',
      ar: 'على الرحب والسعة! أخبرني إذا احتجت إلى أي شيء آخر.',
      hi: 'कोई बात नहीं! अगर कुछ और पूछना हो तो बताइए।',
      ru: 'Пожалуйста! Обращайся, если понадобится что-то ещё.',
      vi: 'Không có gì! Cần giúp gì thêm cứ nhắn mình nhé.',
      tr: 'Rica ederim! Başka bir konuda yardıma ihtiyacın olursa buradayım.',
      id: 'Sama-sama! Beri tahu saja kalau ada hal lain yang ingin dibahas.',
      pl: 'Nie ma za co! Daj znać, jeśli jeszcze w czymś pomóc.',
    };
    if (replies[langCode]) return replies[langCode];
  }

  return null;
}

async function fetchGoogleTranslate(
  text: string,
  sl: string,
  tl: string
): Promise<{ translated: string; detectedSourceLang: string; pronunciation?: string } | null> {
  if (!text.trim()) {
    return { translated: text, detectedSourceLang: sl === 'auto' ? 'en' : sl };
  }

  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx` +
    `&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&dt=rm&q=${encodeURIComponent(text)}`;

  const res = await fetch(url, {
    headers: { 'User-Agent': 'VellumStudio/1.0' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return null;

  const data = (await res.json()) as unknown[];
  const sentences = Array.isArray(data?.[0]) ? (data[0] as unknown[]) : null;
  if (!sentences) return null;

  let translated = '';
  let pronunciation = '';
  for (const row of sentences) {
    if (Array.isArray(row)) {
      if (typeof row[0] === 'string') {
        translated += row[0];
      }
      if (typeof row[2] === 'string' && row[2].trim()) {
        pronunciation += (pronunciation ? ' ' : '') + row[2].trim();
      }
    }
  }

  const detected = typeof data?.[2] === 'string' ? data[2] : sl === 'auto' ? 'en' : sl;
  if (!translated.trim()) return null;

  return {
    translated: translated.trim(),
    detectedSourceLang: detected,
    pronunciation: pronunciation || undefined,
  };
}

async function fetchMyMemoryTranslate(
  text: string,
  sl: string,
  tl: string
): Promise<{ translated: string; detectedSourceLang: string } | null> {
  const cleanSl = sl === 'auto' ? 'en' : sl;
  if (cleanSl === tl) return { translated: text, detectedSourceLang: cleanSl };

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 480))}&langpair=${encodeURIComponent(`${cleanSl}|${tl}`)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) return null;

  const data = (await res.json()) as {
    responseStatus?: number;
    responseData?: { translatedText?: string };
  };
  const translated = data?.responseData?.translatedText?.trim();
  if (!translated || data?.responseStatus === 403) return null;

  return { translated, detectedSourceLang: cleanSl };
}

export async function translateText(
  text: string,
  sl: string,
  tl: string
): Promise<{ translated: string; detectedSourceLang: string; pronunciation?: string }> {
  if (!text.trim() || (sl !== 'auto' && sl.toLowerCase() === tl.toLowerCase())) {
    return { translated: text, detectedSourceLang: sl === 'auto' ? 'en' : sl };
  }

  try {
    const gtx = await fetchGoogleTranslate(text, sl, tl);
    if (gtx) return gtx;
  } catch {
    // Fall through to MyMemory
  }

  if (sl !== 'auto') {
    try {
      const mm = await fetchMyMemoryTranslate(text, sl, tl);
      if (mm) return mm;
    } catch {
      // Fall through to original text
    }
  }

  return { translated: text, detectedSourceLang: sl === 'auto' ? 'en' : sl };
}

/**
 * Translates Markdown prose to `targetLang` while keeping fenced code blocks,
 * inline code spans, image embeds `![alt](/generated-images/...)`, and URLs intact.
 */
export async function translateMarkdown(
  markdown: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  if (sourceLang.toLowerCase() === targetLang.toLowerCase()) {
    return markdown;
  }

  const protectedBlocks: string[] = [];
  const hold = (raw: string): string => {
    const token = `VLMHOLD${protectedBlocks.length}END`;
    protectedBlocks.push(raw);
    return token;
  };

  // Protect fenced code blocks, generated images, markdown links, and inline code
  let working = markdown.replace(/```[\s\S]*?```/g, (m) => hold(m));
  working = working.replace(/!\[([^\]]*)\]\((\/generated-images\/[^)]+|https?:\/\/[^)]+)\)/g, (_m, alt, url) => {
    const urlToken = hold(url);
    return `![${alt}](${urlToken})`;
  });
  working = working.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, (_m, label, url) => {
    const urlToken = hold(url);
    return `[${label}](${urlToken})`;
  });
  working = working.replace(/`[^`\n]+`/g, (m) => hold(m));

  // Translate paragraph-by-paragraph (skipping pure placeholder lines)
  const paragraphs = working.split(/\n{2,}/);
  const translatedParagraphs = await Promise.all(
    paragraphs.map(async (para) => {
      const trimmed = para.trim();
      if (!trimmed) return para;
      if (/^VLMHOLD\d+END$/.test(trimmed)) return para;
      const res = await translateText(para, sourceLang, targetLang);
      return res.translated;
    })
  );

  let joined = translatedParagraphs.join('\n\n');
  // Restore placeholders cleanly even if spaces were inserted around tokens by translation
  joined = joined.replace(/VLMHOLD\s*(\d+)\s*END/gi, (_m, idxStr) => {
    const idx = Number(idxStr);
    return protectedBlocks[idx] ?? '';
  });

  return joined;
}
