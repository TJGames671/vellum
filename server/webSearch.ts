export interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
  source: 'web' | 'wikipedia' | 'instant' | 'weather' | 'news';
}

export interface WebSearchResponse {
  query: string;
  results: WebSearchResult[];
  weatherSummary?: string;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    });
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();
}

function unwrapDuckDuckGoUrl(rawHref: string): string {
  const cleaned = decodeHtmlEntities(rawHref.trim());
  try {
    if (cleaned.startsWith('//')) {
      const parsed = new URL(`https:${cleaned}`);
      const uddg = parsed.searchParams.get('uddg');
      if (uddg && /^https?:\/\//i.test(uddg)) return uddg;
      return `https:${cleaned}`;
    }
    if (cleaned.startsWith('/l/?')) {
      const parsed = new URL(`https://duckduckgo.com${cleaned}`);
      const uddg = parsed.searchParams.get('uddg');
      if (uddg && /^https?:\/\//i.test(uddg)) return uddg;
    }
    if (/^https?:\/\//i.test(cleaned)) {
      return cleaned;
    }
  } catch {
    // Ignore malformed hrefs
  }
  return '';
}

const WEATHER_CODE_LABELS: Record<number, string> = {
  0: 'clear skies',
  1: 'mainly clear skies',
  2: 'partly cloudy',
  3: 'overcast',
  45: 'foggy',
  48: 'depositing rime fog',
  51: 'light drizzle',
  53: 'moderate drizzle',
  55: 'dense drizzle',
  61: 'light rain',
  63: 'moderate rain',
  65: 'heavy rain',
  71: 'light snow',
  73: 'moderate snow',
  75: 'heavy snow',
  80: 'light rain showers',
  81: 'moderate rain showers',
  82: 'heavy rain showers',
  95: 'thunderstorms',
};

async function fetchWeatherForLocation(location: string): Promise<WebSearchResult | null> {
  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl, { signal: AbortSignal.timeout(4000) });
    if (!geoRes.ok) return null;
    const geoData = (await geoRes.json()) as {
      results?: Array<{
        name: string;
        country?: string;
        admin1?: string;
        latitude: number;
        longitude: number;
      }>;
    };
    const place = geoData.results?.[0];
    if (!place) return null;

    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`;

    const wxRes = await fetch(forecastUrl, { signal: AbortSignal.timeout(4000) });
    if (!wxRes.ok) return null;
    const wxData = (await wxRes.json()) as {
      current?: {
        temperature_2m: number;
        apparent_temperature: number;
        relative_humidity_2m: number;
        weather_code: number;
        wind_speed_10m: number;
      };
      daily?: {
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
        precipitation_probability_max?: number[];
      };
    };

    if (!wxData.current) return null;
    const c = wxData.current;
    const tempC = Math.round(c.temperature_2m * 10) / 10;
    const tempF = Math.round(((c.temperature_2m * 9) / 5 + 32) * 10) / 10;
    const feelsC = Math.round(c.apparent_temperature * 10) / 10;
    const feelsF = Math.round(((c.apparent_temperature * 9) / 5 + 32) * 10) / 10;
    const condition = WEATHER_CODE_LABELS[c.weather_code] ?? 'mixed conditions';

    const highC = wxData.daily?.temperature_2m_max?.[0];
    const lowC = wxData.daily?.temperature_2m_min?.[0];
    const rainChance = wxData.daily?.precipitation_probability_max?.[0];

    const placeLabel = [place.name, place.admin1, place.country].filter(Boolean).join(', ');
    const highLowText =
      typeof highC === 'number' && typeof lowC === 'number'
        ? ` Today's forecast ranges from **${Math.round(lowC)}°C (${Math.round((lowC * 9) / 5 + 32)}°F)** to **${Math.round(highC)}°C (${Math.round((highC * 9) / 5 + 32)}°F)**` +
          (typeof rainChance === 'number' ? ` with about a **${rainChance}%** chance of precipitation.` : '.')
        : '';

    const snippet =
      `In **${placeLabel}**, it's currently **${tempC}°C (${tempF}°F)** with **${condition}** ` +
      `(feels like ${feelsC}°C / ${feelsF}°F, humidity ${c.relative_humidity_2m}%, wind ${Math.round(c.wind_speed_10m)} km/h).${highLowText}`;

    return {
      title: `Live Weather in ${placeLabel}`,
      url: `https://open-meteo.com/`,
      snippet,
      source: 'weather',
    };
  } catch {
    return null;
  }
}

async function searchDuckDuckGoHtml(query: string): Promise<WebSearchResult[]> {
  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return [];
    const html = await res.text();

    const results: WebSearchResult[] = [];
    const resultBlocks = html.split(/<div[^>]*class="[^"]*result__body[^"]*"[^>]*>/i).slice(1, 8);

    for (const block of resultBlocks) {
      const linkMatch = block.match(/<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      if (!linkMatch) continue;

      const resolvedUrl = unwrapDuckDuckGoUrl(linkMatch[1]);
      const title = stripTags(linkMatch[2]);
      const snippetMatch = block.match(/<(?:a|div)[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/(?:a|div)>/i);
      const snippet = snippetMatch ? stripTags(snippetMatch[1]) : '';

      if (title && resolvedUrl && snippet.length > 20) {
        results.push({
          title,
          url: resolvedUrl,
          snippet,
          source: 'web',
        });
      }
    }
    return results.slice(0, 4);
  } catch {
    return [];
  }
}

async function searchDuckDuckGoInstant(query: string): Promise<WebSearchResult[]> {
  try {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'VellumStudio/1.0' },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      Heading?: string;
      AbstractText?: string;
      AbstractURL?: string;
      Answer?: string;
      RelatedTopics?: Array<{ Text?: string; FirstURL?: string }>;
    };

    const results: WebSearchResult[] = [];
    if (data.Answer && data.Answer.trim()) {
      results.push({
        title: data.Heading || query,
        url: data.AbstractURL || 'https://duckduckgo.com/',
        snippet: data.Answer.trim(),
        source: 'instant',
      });
    }
    if (data.AbstractText && data.AbstractText.trim()) {
      results.push({
        title: data.Heading || query,
        url: data.AbstractURL || 'https://duckduckgo.com/',
        snippet: data.AbstractText.trim(),
        source: 'instant',
      });
    }
    if (results.length === 0 && Array.isArray(data.RelatedTopics)) {
      for (const topic of data.RelatedTopics.slice(0, 2)) {
        if (topic.Text && topic.FirstURL) {
          results.push({
            title: topic.Text.split(' - ')[0]?.slice(0, 80) || query,
            url: topic.FirstURL,
            snippet: topic.Text,
            source: 'instant',
          });
        }
      }
    }
    return results;
  } catch {
    return [];
  }
}

function toWikipediaTopicQuery(query: string): string {
  const cleaned = query
    .replace(
      /^(?:please\s+|can you\s+|could you\s+)?(?:list|name|enumerate|mention|provide|give me|tell me|show me)\s+(?:me\s+)?(?:the\s+)?(?:top\s+|first\s+|some\s+|a few\s+|any\s+|all\s+|\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)?\s*(?:examples?\s+of\s+|types?\s+of\s+|kinds?\s+of\s+)?/i,
      ''
    )
    .replace(
      /^(?:who (?:is|was|are|were)(?: the)?|what (?:is|was|are|were|sort of|kind of|type of)(?: the| a| an)?|when (?:did|was|were)(?: the)?|where (?:can i|do i|to|is|was|are|were)(?: get| find| buy)?(?: the| a| an)?|how (?:to|many|much|tall|far|old|long|does|do|did)(?: learn| get| make| build| fix| use)?|which(?: is| are)?|why (?:do|does|did|is|are)|tell me about|explain|compare(?: the)?|difference between(?: a| an| the)?)\s+/i,
      ''
    )
    .replace(/\b(?:vs\.?|versus)\b/gi, 'and')
    .replace(/\b(?:does|do|did|have|has|had|is|are|was|were|better)\b\s*$/i, '')
    .replace(/\?+$/g, '')
    .trim();
  return cleaned.length >= 3 ? cleaned : query;
}

async function searchWikipedia(query: string): Promise<WebSearchResult[]> {
  try {
    const wikiQuery = toWikipediaTopicQuery(query);
    const searchUrl =
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(wikiQuery)}` +
      `&utf8=1&format=json&srlimit=5`;
    const searchRes = await fetch(searchUrl, {
      headers: { 'User-Agent': 'VellumStudio/1.0 (https://localhost)' },
      signal: AbortSignal.timeout(3800),
    });
    if (!searchRes.ok) return [];

    const searchData = (await searchRes.json()) as {
      query?: {
        search?: Array<{ title: string; snippet: string }>;
      };
    };
    const hits = searchData.query?.search ?? [];
    if (hits.length === 0) return [];

    const qWords = wikiQuery
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2);
    const rankedHits = [...hits].sort((a, b) => {
      const scoreTitle = (title: string) => {
        const tl = title.toLowerCase();
        let s = 0;
        for (const w of qWords) {
          if (tl.includes(w)) s += 3;
        }
        // Prefer exact/concise encyclopedic titles over tangential sub-articles (e.g. "fraud", "(song)")
        if (tl === wikiQuery.toLowerCase()) s += 5;
        if (/\b(song|album|film|novel|fraud|disambiguation)\b/i.test(tl) && !qWords.some((w) => tl.includes(w))) {
          s -= 4;
        }
        if (/\b(fraud|scam|crime)\b/i.test(tl) && !/\b(fraud|scam|crime)\b/i.test(query)) {
          s -= 5;
        }
        return s - title.length * 0.02;
      };
      return scoreTitle(b.title) - scoreTitle(a.title);
    });

    const topTitle = rankedHits[0].title;
    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      topTitle.replace(/\s+/g, '_')
    )}`;
    const sumRes = await fetch(summaryUrl, {
      headers: { 'User-Agent': 'VellumStudio/1.0 (https://localhost)' },
      signal: AbortSignal.timeout(3500),
    });

    const results: WebSearchResult[] = [];
    if (sumRes.ok) {
      const sumData = (await sumRes.json()) as {
        title?: string;
        extract?: string;
        content_urls?: { desktop?: { page?: string } };
      };
      if (sumData.extract && sumData.extract.trim().length > 25) {
        results.push({
          title: sumData.title || topTitle,
          url:
            sumData.content_urls?.desktop?.page ||
            `https://en.wikipedia.org/wiki/${encodeURIComponent(topTitle.replace(/\s+/g, '_'))}`,
          snippet: sumData.extract.trim(),
          source: 'wikipedia',
        });
      }
    }

    if (results.length === 0) {
      for (const hit of hits.slice(0, 2)) {
        const cleanSnippet = stripTags(hit.snippet);
        if (cleanSnippet) {
          results.push({
            title: hit.title,
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(hit.title.replace(/\s+/g, '_'))}`,
            snippet: cleanSnippet,
            source: 'wikipedia',
          });
        }
      }
    }

    return results;
  } catch {
    return [];
  }
}

export function cleanSearchQuery(prompt: string): string {
  return prompt
    .replace(
      /^(?:can you\s+|please\s+|could you\s+)?(?:search(?:\s+the\s+web)?(?:\s+for)?|look\s+up|google|find(?:\s+online|\s+out)?|check(?:\s+online)?)\s+/i,
      ''
    )
    .replace(/\?+$/g, '')
    .trim();
}

function extractNewsTopic(query: string): string {
  return query
    .replace(
      /\b(what is|what's|whats|tell me|give me|show me|find|latest|breaking|today's|todays|today|recent|current|news|headlines|updates?|about|on|for|in the|the|right now)\b/gi,
      ' '
    )
    .replace(/\s+/g, ' ')
    .replace(/\?+$/g, '')
    .trim();
}

async function fetchGoogleNewsRss(query: string): Promise<WebSearchResult[]> {
  try {
    const topic = extractNewsTopic(query);
    const rssUrl =
      topic.length >= 2
        ? `https://news.google.com/rss/search?q=${encodeURIComponent(topic)}&hl=en-US&gl=US&ceid=US:en`
        : `https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en`;

    const res = await fetch(rssUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return [];
    const xml = await res.text();

    const items = [
      ...xml.matchAll(
        /<item>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<link>([\s\S]*?)<\/link>(?:[\s\S]*?<pubDate>([\s\S]*?)<\/pubDate>)?/gi
      ),
    ];

    const results: WebSearchResult[] = [];
    for (const match of items.slice(0, 5)) {
      const rawTitle = decodeHtmlEntities(match[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim());
      const rawLink = decodeHtmlEntities(match[2].trim());
      const pubDate = match[3] ? decodeHtmlEntities(match[3].trim()).replace(/\s+GMT$/i, '') : '';
      if (!rawTitle || !/^https?:\/\//i.test(rawLink)) continue;

      const dateSuffix = pubDate ? ` (${pubDate})` : '';
      results.push({
        title: rawTitle,
        url: rawLink,
        snippet: `${rawTitle}${dateSuffix}.`,
        source: 'news',
      });
    }
    return results;
  } catch {
    return [];
  }
}

export async function performWebSearch(rawQuery: string): Promise<WebSearchResponse> {
  const query = cleanSearchQuery(rawQuery) || rawQuery.trim();
  const lower = query.toLowerCase();

  // Check if this is a weather query first
  const weatherLocMatch = lower.match(
    /(?:weather|temperature|forecast|raining|rain|snowing)\s+(?:in|for|at)\s+([a-z\s,.-]{2,50})/i
  ) || lower.match(/^([a-z\s,.-]{2,40})\s+(?:weather|forecast)$/i);

  if (weatherLocMatch) {
    const loc = weatherLocMatch[1]
      .replace(/\b(today|tonight|tomorrow|right now|currently|now)\b/gi, '')
      .trim();
    if (loc.length >= 2) {
      const wx = await fetchWeatherForLocation(loc);
      if (wx) {
        return {
          query,
          results: [wx],
          weatherSummary: wx.snippet,
        };
      }
    }
  }

  const isNewsQuery =
    /\b(news|headlines|breaking|current events|trending|what happened)\b/i.test(lower) ||
    (/\blatest\b/i.test(lower) && !/\b(latest version|latest release)\b/i.test(lower));

  const [newsResults, ddgResults, instantResults, wikiResults] = await Promise.all([
    isNewsQuery ? fetchGoogleNewsRss(query) : Promise.resolve([]),
    searchDuckDuckGoHtml(query),
    searchDuckDuckGoInstant(query),
    searchWikipedia(query),
  ]);

  const combined: WebSearchResult[] = [];
  const seenUrls = new Set<string>();

  for (const item of [...newsResults, ...instantResults, ...ddgResults, ...wikiResults]) {
    if (!item.url || seenUrls.has(item.url)) continue;
    seenUrls.add(item.url);
    combined.push(item);
  }

  return {
    query,
    results: combined.slice(0, 6),
  };
}
