import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export const GENERATED_IMAGES_DIR = path.resolve(process.cwd(), 'generated_images');

function ensureImagesDir(): void {
  if (!fs.existsSync(GENERATED_IMAGES_DIR)) {
    fs.mkdirSync(GENERATED_IMAGES_DIR, { recursive: true });
  }
}

export interface ImageIntent {
  prompt: string;
  isFollowUp: boolean;
}

export interface GeneratedImageResult {
  url: string;
  alt: string;
  enhancedPrompt: string;
  width: number;
  height: number;
  engineUsed: 'flux-schnell' | 'flux' | 'turbo';
}

export function extractPreviousImageAlt(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role === 'assistant') {
      const imgMatch = m.content.match(/!\[([^\]]+)\]\(\/generated-images\/[^)]+\)/);
      if (imgMatch && imgMatch[1].trim().length >= 2) {
        return imgMatch[1].trim();
      }
    }
  }
  return null;
}

export function detectImageRequest(
  userPrompt: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  forceImageMode = false
): ImageIntent | null {
  const trimmed = userPrompt.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();

  if (forceImageMode) {
    const cleaned = trimmed
      .replace(/^\/(?:image|imagine|draw|pic)\s+/i, '')
      .trim();
    return {
      prompt: cleaned || trimmed,
      isFollowUp: false,
    };
  }

  // Never hijack code generation or English idioms
  if (
    /\b(python|javascript|typescript|html|css|svg code|canvas code|turtle|matplotlib|write code|code to draw|coding|function|script|algorithm)\b/i.test(
      lower
    )
  ) {
    return null;
  }
  if (
    /\b(draw a conclusion|draw conclusions|draw attention|draw the line|draw a blank|draw a parallel|paint a picture in words|picture of health|big picture|what did i (?:just )?ask|what picture did)\b/i.test(
      lower
    )
  ) {
    return null;
  }

  // Follow-up refinements or regenerations right after a generated picture
  const prevAlt = extractPreviousImageAlt(messages);
  if (prevAlt) {
    if (
      /^(?:draw|generate|create|make)\s+(?:another|one more|a new|a different)\s*(?:one|picture|image|pic|version)?[!.\s]*$/i.test(
        lower
      ) ||
      /^(?:try again|another one|regenerate(?: the)?(?: picture| image)?)[!.\s]*$/i.test(lower)
    ) {
      return { prompt: prevAlt, isFollowUp: true };
    }
    const restyleMatch = trimmed.match(
      /^(?:make it|turn it into|change(?: the)? style to|now in|restyle as|add)\s+(.+)/i
    );
    if (restyleMatch && restyleMatch[1].trim().length >= 2) {
      const modifier = restyleMatch[1].replace(/[.!?]+$/, '').trim();
      const combined = /^(?:add)\b/i.test(trimmed)
        ? `${prevAlt}, ${modifier}`
        : /\bstyle\s*$/i.test(modifier)
          ? `${prevAlt}, ${modifier}`
          : `${prevAlt}, ${modifier} style`;
      return { prompt: combined, isFollowUp: true };
    }
  }

  // Slash command
  const slashMatch = trimmed.match(/^\/(?:image|imagine|draw|pic)\s+(.+)/i);
  if (slashMatch && slashMatch[1].trim().length >= 2) {
    return { prompt: slashMatch[1].trim(), isFollowUp: false };
  }

  // Direct explicit generation phrasing
  const explicitPatterns: RegExp[] = [
    /^(?:please\s+|can you\s+|could you\s+|would you\s+)?(?:generate|create|make|render|produce|design|draw|paint|sketch|illustrate)\s+(?:me\s+)?(?:a|an|the)?\s*(?:(?:high[- ]quality|detailed|realistic|photorealistic|cute|cool|beautiful|awesome|epic|simple|minimalist|anime|watercolor|3d|oil)\s+)*(?:picture|pic|image|photo|photograph|artwork|art|illustration|portrait|painting|drawing|sketch|wallpaper|poster|logo|icon|avatar|scene)\s+(?:of|about|for|with|showing|featuring)?\s*(.+)/i,
    /^(?:please\s+|can you\s+|could you\s+|would you\s+)?(?:show me|give me|send me)\s+(?:a|an)?\s*(?:(?:generated|custom|new|ai)\s+)?(?:picture|pic|image|photo|drawing|illustration|artwork|wallpaper|painting)\s+(?:of|with|showing|featuring)\s+(.+)/i,
    /^(?:please\s+|can you\s+|could you\s+|would you\s+)?(?:draw|paint|sketch|illustrate)\s+(?:me\s+)?(.+)/i,
    /^(?:please\s+|can you\s+|could you\s+)?design\s+(?:me\s+)?(?:a|an)?\s*(?:logo|wallpaper|poster|icon|avatar|cover art|banner)\s+(?:for|of|with)?\s*(.+)/i,
    /^(?:a\s+)?(?:picture|pic|image|drawing|painting|illustration|wallpaper)\s+of\s+(.+)/i,
  ];

  for (const rx of explicitPatterns) {
    const match = trimmed.match(rx);
    if (match && match[1]) {
      const subject = match[1].replace(/[?!.]+$/, '').trim();
      if (subject.length >= 2) {
        return { prompt: subject, isFollowUp: false };
      }
    }
  }

  return null;
}

function chooseDimensions(rawPrompt: string): { width: number; height: number } {
  const lower = rawPrompt.toLowerCase();
  if (/\b(wide|widescreen|landscape|banner|desktop wallpaper|cinematic|panorama|16:9)\b/i.test(lower)) {
    return { width: 1280, height: 720 };
  }
  if (/\b(tall|vertical|phone wallpaper|mobile wallpaper|portrait|poster|book cover|9:16|3:4)\b/i.test(lower)) {
    return { width: 768, height: 1024 };
  }
  if (/\b(4:3|thumbnail)\b/i.test(lower)) {
    return { width: 1024, height: 768 };
  }
  return { width: 1024, height: 1024 };
}

export function enhanceImagePrompt(rawSubject: string): {
  cleanSubject: string;
  enhancedPrompt: string;
  width: number;
  height: number;
} {
  const cleanSubject = rawSubject
    .replace(/^(?:of|for|about|showing)\s+/i, '')
    .replace(/[.!?]+$/, '')
    .trim();

  const { width, height } = chooseDimensions(cleanSubject);
  const lower = cleanSubject.toLowerCase();

  const hasExplicitStyle =
    /\b(photorealistic|photo|photograph|hyperrealistic|anime|manga|studio ghibli|watercolor|oil painting|acrylic|pixel art|3d render|blender|pixar|unreal engine|sketch|pencil|charcoal|minimalist|flat vector|logo|cyberpunk|synthwave|retro|vintage|cartoon|comic|stained glass|ukiyo-e|impressionist|isometric|cinematic)\b/i.test(
      lower
    );

  if (hasExplicitStyle) {
    const enhanced =
      cleanSubject.split(/\s+/).length >= 10
        ? `${cleanSubject}, masterpiece quality, sharp focus, rich detail, balanced composition`
        : `${cleanSubject}, crisp detail, harmonious lighting, balanced composition, high quality`;
    return { cleanSubject, enhancedPrompt: enhanced, width, height };
  }

  // Pick a naturally fitting visual treatment when user didn't specify one
  const looksIllustrated =
    /\b(dragon|wizard|fairy|unicorn|elf|goblin|spaceship|alien|monster|mech|magic|enchanted|superhero|cartoon|mascot|emblem|icon)\b/i.test(
      lower
    );

  if (looksIllustrated) {
    return {
      cleanSubject,
      enhancedPrompt: `${cleanSubject}, richly detailed digital illustration, atmospheric volumetric lighting, vibrant cohesive color palette, expressive composition, crisp high resolution`,
      width,
      height,
    };
  }

  return {
    cleanSubject,
    enhancedPrompt: `${cleanSubject}, natural cinematic photography, crisp fine detail, soft realistic lighting, rich textures, well-balanced framing, sharp focus, high quality`,
    width,
    height,
  };
}

interface ImageDownload {
  buffer: Buffer;
  ext: 'jpg' | 'png' | 'webp';
}

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function fetchFluxSchnellSpace(
  prompt: string,
  width: number,
  height: number,
  seed: number,
  signal?: AbortSignal
): Promise<ImageDownload | null> {
  const spaceBase = 'https://black-forest-labs-flux-1-schnell.hf.space';
  const w = Math.min(1280, Math.max(512, Math.round(width / 16) * 16));
  const h = Math.min(1280, Math.max(512, Math.round(height / 16) * 16));

  const submitRes = await fetch(`${spaceBase}/gradio_api/call/infer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      data: [prompt, seed, false, w, h, 4],
    }),
    signal,
  });

  if (!submitRes.ok) return null;
  const submitJson = (await submitRes.json()) as { event_id?: string };
  if (!submitJson.event_id) return null;

  // No arbitrary timeout—wait as long as the generator needs unless caller aborts
  const sseRes = await fetch(`${spaceBase}/gradio_api/call/infer/${submitJson.event_id}`, {
    signal,
  });
  if (!sseRes.ok) return null;

  const sseText = await sseRes.text();
  if (!sseText.includes('event: complete')) return null;

  const dataLine = sseText
    .split('\n')
    .reverse()
    .find((line) => line.startsWith('data: '));
  if (!dataLine) return null;

  const parsed = JSON.parse(dataLine.slice(6)) as Array<unknown>;
  const fileObj = parsed?.[0] as { url?: string; path?: string } | undefined;
  const imgUrl =
    fileObj?.url ||
    (fileObj?.path ? `${spaceBase}/gradio_api/file=${fileObj.path}` : null);
  if (!imgUrl) return null;

  const fileRes = await fetch(imgUrl, { signal });
  if (!fileRes.ok) return null;

  const contentType = (fileRes.headers.get('content-type') || '').toLowerCase();
  const buffer = Buffer.from(await fileRes.arrayBuffer());
  if (buffer.length < 4000) return null;

  const ext: 'jpg' | 'png' | 'webp' =
    contentType.includes('png') || imgUrl.endsWith('.png')
      ? 'png'
      : contentType.includes('jpeg') || contentType.includes('jpg') || imgUrl.endsWith('.jpg')
        ? 'jpg'
        : 'webp';

  return { buffer, ext };
}

async function fetchPollinationsImage(
  prompt: string,
  width: number,
  height: number,
  model: 'flux' | 'turbo',
  seed: number,
  onStatus?: (status: string) => void,
  signal?: AbortSignal
): Promise<ImageDownload | null> {
  const encoded = encodeURIComponent(prompt);
  const url = `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&model=${model}&nologo=true&seed=${seed}`;

  // Wait patiently through any rate-limit / queue windows without an artificial timeout
  for (let attempt = 0; attempt < 8; attempt++) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'VellumStudio/1.0',
        Accept: 'image/*',
      },
      signal,
    });

    if (res.status === 402 || res.status === 429 || res.status === 503 || res.status === 504) {
      const errText = await res.text().catch(() => '');
      const retryMatch = errText.match(/retry\s+after\s+(\d+)\s*s/i);
      const headerRetry = Number(res.headers.get('retry-after') || '0');
      const waitSec = retryMatch
        ? Math.max(2, Number(retryMatch[1]) + 1)
        : headerRetry > 0
          ? Math.max(2, headerRetry + 1)
          : 10;

      onStatus?.(`Still generating your picture (waiting ${waitSec}s for the image queue)...`);
      await sleepWithAbort(waitSec * 1000, signal);
      continue;
    }

    if (!res.ok) return null;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.startsWith('image/')) return null;

    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < 4000) return null;

    const ext: 'jpg' | 'png' | 'webp' = contentType.includes('png')
      ? 'png'
      : contentType.includes('webp')
        ? 'webp'
        : 'jpg';

    return { buffer, ext };
  }

  return null;
}

export async function generatePicture(
  rawSubject: string,
  onStatus?: (status: string) => void,
  signal?: AbortSignal
): Promise<GeneratedImageResult> {
  ensureImagesDir();

  const { cleanSubject, enhancedPrompt, width, height } = enhanceImagePrompt(rawSubject);
  const seed = Math.floor(Math.random() * 1_000_000_000);
  const id = `img_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  const startedAt = Date.now();
  const heartbeat = setInterval(() => {
    const elapsedSec = Math.round((Date.now() - startedAt) / 1000);
    if (elapsedSec >= 8) {
      onStatus?.(`Painting "${cleanSubject.slice(0, 48)}"... (${elapsedSec}s)`);
    }
  }, 8000);

  try {
    // 1. Primary: FLUX.1-schnell (no time limit—waits until complete or user cancels)
    try {
      const schnellResult = await fetchFluxSchnellSpace(
        enhancedPrompt,
        width,
        height,
        seed,
        signal
      );
      if (schnellResult) {
        const filename = `${id}.${schnellResult.ext}`;
        fs.writeFileSync(path.join(GENERATED_IMAGES_DIR, filename), schnellResult.buffer);
        return {
          url: `/generated-images/${filename}`,
          alt: cleanSubject,
          enhancedPrompt,
          width,
          height,
          engineUsed: 'flux-schnell',
        };
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      // Fall through to secondary engine if FLUX.1-schnell errored
    }

    // 2. Secondary: Pollinations Flux (patient queue retry, no time limit)
    onStatus?.(`Rendering "${cleanSubject.slice(0, 48)}"...`);
    try {
      const fluxResult = await fetchPollinationsImage(
        enhancedPrompt,
        width,
        height,
        'flux',
        seed,
        onStatus,
        signal
      );
      if (fluxResult) {
        const filename = `${id}.${fluxResult.ext}`;
        fs.writeFileSync(path.join(GENERATED_IMAGES_DIR, filename), fluxResult.buffer);
        return {
          url: `/generated-images/${filename}`,
          alt: cleanSubject,
          enhancedPrompt,
          width,
          height,
          engineUsed: 'flux',
        };
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      // Fall through to Turbo
    }

    // 3. Tertiary: Pollinations Turbo (no time limit)
    try {
      const turboW = Math.min(width, 896);
      const turboH = Math.min(height, 896);
      const turboResult = await fetchPollinationsImage(
        enhancedPrompt,
        turboW,
        turboH,
        'turbo',
        seed + 1,
        onStatus,
        signal
      );
      if (turboResult) {
        const filename = `${id}.${turboResult.ext}`;
        fs.writeFileSync(path.join(GENERATED_IMAGES_DIR, filename), turboResult.buffer);
        return {
          url: `/generated-images/${filename}`,
          alt: cleanSubject,
          enhancedPrompt,
          width: turboW,
          height: turboH,
          engineUsed: 'turbo',
        };
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
    }

    throw new Error('Image generation services are currently unavailable.');
  } finally {
    clearInterval(heartbeat);
  }
}
