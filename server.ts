import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import { createServer as createHttpServer } from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  CustomLanguageEngine,
  type ChatTurn,
  type PastMemoryItem,
  type PersonalizationContext,
} from './server/customModelEngine.ts';
import { GENERATED_IMAGES_DIR, generatePicture } from './server/imageGenerator.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const engine = new CustomLanguageEngine();

function isSafeExternalModelUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    // Block cloud metadata hosts
    if (
      host === '169.254.169.254' ||
      host === 'metadata.google.internal' ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function getExternalEndpoint(): { configured: boolean; url: string | null; hostLabel: string | null } {
  const raw = process.env.CUSTOM_MODEL_URL?.trim() || '';
  if (!raw || !isSafeExternalModelUrl(raw)) {
    return { configured: false, url: null, hostLabel: null };
  }
  const parsed = new URL(raw);
  return {
    configured: true,
    url: raw,
    hostLabel: parsed.host,
  };
}

function sanitizePersonalization(raw: unknown): PersonalizationContext {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const rawLength = obj.responseLength;
  const responseLength =
    rawLength === 'concise' || rawLength === 'detailed' ? rawLength : 'balanced';

  const interests = Array.isArray(obj.interests)
    ? obj.interests.filter((x): x is string => typeof x === 'string').slice(0, 20)
    : [];

  const learnedTraits = Array.isArray(obj.learnedTraits)
    ? obj.learnedTraits.filter((x): x is string => typeof x === 'string').slice(0, 25)
    : [];

  return {
    displayName: typeof obj.displayName === 'string' ? obj.displayName.slice(0, 120) : undefined,
    toneStyle:
      typeof obj.toneStyle === 'string' && obj.toneStyle.trim().length > 0
        ? obj.toneStyle.slice(0, 80)
        : 'Warm & Collaborative',
    responseLength,
    interests,
    learnedTraits,
    systemDirective:
      typeof obj.systemDirective === 'string' ? obj.systemDirective.slice(0, 2000) : '',
  };
}

function sanitizeMessages(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is ChatTurn =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'assistant') &&
        typeof (item as ChatTurn).content === 'string'
    )
    .slice(-50)
    .map((item) => ({
      role: item.role,
      content: item.content.slice(0, 16000),
    }));
}

function sanitizePastMemories(raw: unknown): PastMemoryItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is PastMemoryItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as PastMemoryItem).question === 'string' &&
        typeof (item as PastMemoryItem).reply === 'string'
    )
    .slice(-60)
    .map((item) => ({
      threadTitle: typeof item.threadTitle === 'string' ? item.threadTitle.slice(0, 160) : undefined,
      question: item.question.slice(0, 1000),
      reply: item.reply.slice(0, 3000),
      timestamp: typeof item.timestamp === 'string' ? item.timestamp.slice(0, 64) : undefined,
    }));
}

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/generated-images/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!/^[a-zA-Z0-9_.-]+\.(jpg|jpeg|png|webp|svg)$/i.test(filename)) {
      res.status(400).json({ error: 'Invalid image filename.' });
      return;
    }
    const filePath = path.join(GENERATED_IMAGES_DIR, filename);
    if (!filePath.startsWith(GENERATED_IMAGES_DIR) || !fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }
    const ext = path.extname(filename).toLowerCase();
    const mime =
      ext === '.png'
        ? 'image/png'
        : ext === '.webp'
          ? 'image/webp'
          : ext === '.svg'
            ? 'image/svg+xml'
            : 'image/jpeg';
    res.setHeader('Content-Type', mime);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(filePath);
  });

  app.post('/api/images/generate', async (req: Request, res: Response) => {
    res.setTimeout(0);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 1000) : '';
    if (!prompt) {
      res.status(400).json({ error: 'Image prompt cannot be empty.' });
      return;
    }
    const abortCtrl = new AbortController();
    res.on('close', () => {
      if (!res.writableFinished) abortCtrl.abort();
    });
    try {
      const result = await generatePicture(prompt, undefined, abortCtrl.signal);
      res.json(result);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      const msg = err instanceof Error ? err.message : 'Image generation failed';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  app.get('/api/model/status', (_req: Request, res: Response) => {
    const external = getExternalEndpoint();
    res.json({
      stats: engine.getStats(),
      corpusPreview: engine.getCorpus(),
      externalEndpoint: {
        configured: external.configured,
        hostLabel: external.hostLabel,
      },
    });
  });

  app.post('/api/model/train', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const corpus = typeof body.corpus === 'string' ? body.corpus.slice(0, 50000) : '';
    const modelName = typeof body.modelName === 'string' ? body.modelName.slice(0, 64) : undefined;

    if (!corpus.trim()) {
      res.status(400).json({ error: 'Training corpus cannot be empty.' });
      return;
    }

    const stats = engine.train(corpus, modelName);
    res.json({ stats });
  });

  app.post('/api/model/inspect', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const seed = typeof body.seed === 'string' ? body.seed.slice(0, 500) : '';
    const temperature =
      typeof body.temperature === 'number' && Number.isFinite(body.temperature)
        ? Math.max(0.1, Math.min(body.temperature, 1.5))
        : 0.7;

    const predictions = engine.predictNextTokens(seed, temperature, 6);
    res.json({ predictions });
  });

  app.get('/api/knowledge/learned', (_req: Request, res: Response) => {
    res.json({
      count: engine.getLearnedKnowledgeCount(),
      entries: engine.getLearnedKnowledge(100),
    });
  });

  app.post('/api/knowledge/sync', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const rawEntries = Array.isArray(body.entries) ? body.entries.slice(0, 200) : [];
    const added = engine.syncLearnedKnowledge(rawEntries);
    res.json({
      added,
      count: engine.getLearnedKnowledgeCount(),
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const messages = sanitizeMessages(body.messages);
    if (messages.length === 0) {
      res.status(400).json({ error: 'At least one message is required.' });
      return;
    }

    const personalization = sanitizePersonalization(body.personalization);
    const requestedMode = body.mode === 'external' ? 'external' : 'builtin';
    const temperature =
      typeof body.temperature === 'number' && Number.isFinite(body.temperature)
        ? Math.max(0.1, Math.min(body.temperature, 1.5))
        : 0.7;
    const maxTokens =
      typeof body.maxTokens === 'number' && Number.isFinite(body.maxTokens)
        ? Math.max(64, Math.min(Math.round(body.maxTokens), 2048))
        : 640;

    res.setTimeout(0);
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const writeEvent = (payload: Record<string, unknown>): void => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    let closed = false;
    const streamAbort = new AbortController();
    res.on('close', () => {
      if (!res.writableFinished) {
        closed = true;
        streamAbort.abort();
      }
    });

    const external = getExternalEndpoint();
    if (requestedMode === 'external' && external.configured && external.url) {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        const apiKey = process.env.CUSTOM_MODEL_API_KEY?.trim();
        if (apiKey) {
          headers.Authorization = `Bearer ${apiKey}`;
        }

        const upstream = await fetch(external.url, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            messages,
            personalization,
            temperature,
            max_tokens: maxTokens,
            stream: false,
          }),
        });

        if (!upstream.ok) {
          throw new Error(`Custom model server returned HTTP ${upstream.status}`);
        }

        const data = (await upstream.json()) as Record<string, unknown>;
        const replyText =
          typeof data.reply === 'string'
            ? data.reply
            : typeof data.content === 'string'
              ? data.content
              : typeof data.response === 'string'
                ? data.response
                : JSON.stringify(data);

        const chunks = replyText.split(/(\s+)/);
        for (const chunk of chunks) {
          if (closed || res.writableEnded) break;
          writeEvent({ type: 'token', token: chunk });
          await new Promise((resolve) => setTimeout(resolve, 10));
        }

        if (!closed && !res.writableEnded) {
          writeEvent({
            type: 'done',
            sourceMode: 'external',
            tokenCount: chunks.filter((c) => c.trim().length > 0).length,
            adaptedFor: personalization.interests.slice(0, 4),
          });
          res.end();
        }
        return;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'External endpoint unreachable';
        writeEvent({
          type: 'error',
          error: `Custom model server error: ${message}`,
        });
        res.end();
        return;
      }
    }

    if (requestedMode === 'external' && !external.configured) {
      writeEvent({
        type: 'error',
        error:
          'No private endpoint URL is configured on the server. Switch to Built-in Assistant or set CUSTOM_MODEL_URL in Secrets.',
      });
      res.end();
      return;
    }

    // Built-in assistant streaming (automatic smart web search + self-learning, picture generation, & past Q&A memory)
    const allowWebSearch = true;
    const imageMode = body.imageMode === true;
    const pastMemories = sanitizePastMemories(body.pastMemories);
    const keepalive = setInterval(() => {
      if (!closed && !res.writableEnded) {
        res.write(': keepalive\n\n');
      }
    }, 10000);

    let result;
    try {
      result = await engine.generateReplyAsync(
        messages,
        personalization,
        temperature,
        maxTokens,
        {
          allowWebSearch,
          pastMemories,
          imageMode,
          signal: streamAbort.signal,
          onStatus: (status) => {
            if (!closed && !res.writableEnded) {
              writeEvent({ type: 'status', status });
            }
          },
        }
      );
    } catch (err) {
      clearInterval(keepalive);
      if ((err as Error).name === 'AbortError' || closed || res.writableEnded) {
        if (!res.writableEnded) res.end();
        return;
      }
      const message = err instanceof Error ? err.message : 'Assistant error';
      writeEvent({ type: 'error', error: message });
      res.end();
      return;
    }
    clearInterval(keepalive);
    const parts = result.text.split(/(\s+)/);

    for (const part of parts) {
      if (closed || res.writableEnded) break;
      writeEvent({ type: 'token', token: part });
      await new Promise((resolve) => setTimeout(resolve, 12));
    }

    if (!closed && !res.writableEnded) {
      writeEvent({
        type: 'done',
        sourceMode: 'builtin',
        tokenCount: result.tokenCount,
        adaptedFor: result.adaptedFor,
        topPredictions: result.topPredictions,
        webSearched: Boolean(result.webSearched),
        imageGenerated: Boolean(result.imageGenerated),
        learnedEntry: result.learnedEntry ?? null,
      });
      res.end();
    }
  });

  const httpServer = createHttpServer(app);
  httpServer.requestTimeout = 0;

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Vellum AI Studio server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
