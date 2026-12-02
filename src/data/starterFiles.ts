export interface BuildStepItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
  codeHint: string;
}

export interface StarterFileSpec {
  filename: string;
  language: string;
  role: string;
  content: string;
}

export const BUILD_STEPS: BuildStepItem[] = [
  {
    id: 'step-1',
    number: '01',
    title: 'Curate & Clean Your Training Corpus',
    summary:
      'Gather domain text, Q&A transcripts, or instruction pairs into UTF-8 files. Clean whitespace, deduplicate lines, and split into train/validation sets.',
    deliverables: ['corpus.txt or dataset.jsonl', 'Train / validation split (90% / 10%)'],
    codeHint: 'python -c "print(len(open(\'corpus.txt\').read().split()))"',
  },
  {
    id: 'step-2',
    number: '02',
    title: 'Train a Custom Tokenizer',
    summary:
      'Map raw characters or subwords (BPE / WordPiece) to integer token IDs so your neural network processes numbers cleanly. Save your vocabulary mapping alongside model checkpoints.',
    deliverables: ['vocab.json or tokenizer.json', 'Special tokens: <pad>, <bos>, <eos>'],
    codeHint: 'vocab = {ch: i for i, ch in enumerate(sorted(set(text)))}',
  },
  {
    id: 'step-3',
    number: '03',
    title: 'Define & Train Your Own Neural Model',
    summary:
      'Build a causal Transformer decoder in PyTorch from scratch (token embeddings, positional encodings, multi-head attention, MLP blocks), optimize cross-entropy loss with AdamW, and save weights.',
    deliverables: ['train_model.py', 'model_weights.pt checkpoint'],
    codeHint: 'python train_model.py --epochs 12 --batch-size 32',
  },
  {
    id: 'step-4',
    number: '04',
    title: 'Wrap Inference in a Local Model Server',
    summary:
      'Load your saved weights once into memory via FastAPI and expose a POST /generate endpoint that decodes next-token probabilities using temperature and top-k sampling.',
    deliverables: ['model_server.py', 'POST /generate JSON or SSE stream'],
    codeHint: 'uvicorn model_server:app --host 0.0.0.0 --port 8000',
  },
  {
    id: 'step-5',
    number: '05',
    title: 'Create the Secure Backend Proxy (server.js)',
    summary:
      'Serve your website from Node/Express and forward /api/chat requests to your custom model server. Keep CUSTOM_MODEL_URL and API credentials strictly in server environment variables.',
    deliverables: ['server.js / server.ts', '.env configuration'],
    codeHint: 'CUSTOM_MODEL_URL=http://localhost:8000/generate node server.js',
  },
  {
    id: 'step-6',
    number: '06',
    title: 'Build the Chat Frontend (.html, .css, .js)',
    summary:
      'Structure the sidebar, message canvas, Light/Dark theme switch, and gradient logo in index.html + styles.css, then stream replies incrementally in app.js with Fetch ReadableStream.',
    deliverables: ['index.html', 'styles.css', 'app.js'],
    codeHint: 'const reader = response.body.getReader();',
  },
  {
    id: 'step-7',
    number: '07',
    title: 'Add Account Sync, Personalization & Deploy',
    summary:
      'Connect Google Sign-In + Firestore to auto-save conversations and store the user’s tone, personality cues, and interests, then deploy your backend proxy and model server.',
    deliverables: ['Firestore security rules', 'Persistent user memory & theme sync'],
    codeHint: 'npm run build && node server.js',
  },
];

export const STARTER_FILES: StarterFileSpec[] = [
  {
    filename: 'index.html',
    language: 'html',
    role: 'Standalone semantic chat page with minimal gradient logo and Light/Dark toggle',
    content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Vellum Studio — Custom AI Chat</title>
    <link rel="stylesheet" href="./styles.css" />
  </head>
  <body>
    <div class="studio-shell">
      <aside class="sidebar" id="sidebar">
        <div class="brand">
          <svg class="brand-logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="vellumGrad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#1F4E43" />
                <stop offset="55%" stop-color="#2F7A6D" />
                <stop offset="100%" stop-color="#C98A3E" />
              </linearGradient>
            </defs>
            <rect x="3" y="3" width="26" height="26" rx="8" stroke="url(#vellumGrad)" stroke-width="2.2" />
            <path d="M10 11L16 21L22 11" stroke="url(#vellumGrad)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span class="brand-name">Vellum AI</span>
        </div>

        <button class="btn-primary" id="newChatBtn" type="button">+ New Chat</button>
        <div class="thread-list" id="threadList"></div>

        <div class="sidebar-footer">
          <button class="btn-ghost" id="themeToggleBtn" type="button">Toggle Light / Dark</button>
        </div>
      </aside>

      <main class="chat-main">
        <header class="topbar">
          <span class="topbar-title" id="activeThreadTitle">New Conversation</span>
          <span class="topbar-meta" id="personaSummary">Tone: Warm &amp; Collaborative</span>
        </header>

        <section class="messages" id="messages"></section>

        <form class="composer" id="composerForm">
          <textarea
            id="promptInput"
            rows="1"
            placeholder="Message your custom AI model..."
            required
          ></textarea>
          <button class="btn-send" id="sendBtn" type="submit">Send</button>
        </form>
      </main>
    </div>
    <script src="./app.js" defer></script>
  </body>
</html>`,
  },
  {
    filename: 'styles.css',
    language: 'css',
    role: 'Warm modern creative studio stylesheet with Light & Dark CSS variables',
    content: `:root {
  --bg: #F7F6F2;
  --surface: #FFFFFF;
  --border: #E5E3DC;
  --text: #1C1B18;
  --muted: #6E6B63;
  --accent: #1F4E43;
  --accent-fg: #FFFFFF;
}

html.dark {
  --bg: #141311;
  --surface: #1E1C19;
  --border: #2E2B26;
  --text: #F2EFE9;
  --muted: #9E9A90;
  --accent: #4FA892;
  --accent-fg: #111311;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, -apple-system, sans-serif;
  background: var(--bg);
  color: var(--text);
}

.studio-shell {
  display: grid;
  grid-template-columns: 260px 1fr;
  height: 100vh;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px 16px;
  background: var(--surface);
  border-right: 1px solid var(--border);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-logo { width: 28px; height: 28px; }
.brand-name { font-weight: 700; letter-spacing: -0.02em; }

.btn-primary, .btn-send {
  padding: 10px 16px;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: var(--accent-fg);
  font-weight: 600;
  cursor: pointer;
}

.btn-ghost {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: transparent;
  color: var(--text);
  cursor: pointer;
}

.thread-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.thread-item {
  text-align: left;
  padding: 9px 12px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text);
  cursor: pointer;
}

.thread-item.active { background: rgba(31, 78, 67, 0.12); }

.chat-main {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 28px;
  border-bottom: 1px solid var(--border);
}

.topbar-meta { font-size: 13px; color: var(--muted); }

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 28px;
  max-width: 820px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.msg {
  padding: 14px 18px;
  border-radius: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.msg.user {
  align-self: flex-end;
  background: var(--accent);
  color: var(--accent-fg);
  max-width: 75%;
}

.msg.assistant {
  align-self: flex-start;
  background: var(--surface);
  border: 1px solid var(--border);
  max-width: 85%;
}

.composer {
  display: flex;
  gap: 12px;
  padding: 16px 28px 24px;
  max-width: 820px;
  width: 100%;
  margin: 0 auto;
}

.composer textarea {
  flex: 1;
  resize: none;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
}`,
  },
  {
    filename: 'app.js',
    language: 'javascript',
    role: 'Vanilla JS streaming client with auto-saved threads, theme sync, and interest adaptation',
    content: `const STORAGE_KEY = 'vellum_standalone_threads';
const THEME_KEY = 'vellum_standalone_theme';

let threads = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let activeId = threads[0]?.id || null;
const userInterests = ['Custom AI Models', 'Web Design'];

const messagesEl = document.getElementById('messages');
const threadListEl = document.getElementById('threadList');
const titleEl = document.getElementById('activeThreadTitle');
const formEl = document.getElementById('composerForm');
const inputEl = document.getElementById('promptInput');

function saveThreads() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
}

function getActiveThread() {
  return threads.find((t) => t.id === activeId) || null;
}

function createThread() {
  const thread = { id: 'thr_' + Date.now(), title: 'New Conversation', messages: [] };
  threads.unshift(thread);
  activeId = thread.id;
  saveThreads();
  render();
}

function render() {
  const active = getActiveThread();
  titleEl.textContent = active ? active.title : 'New Conversation';

  threadListEl.innerHTML = '';
  threads.forEach((t) => {
    const btn = document.createElement('button');
    btn.className = 'thread-item' + (t.id === activeId ? ' active' : '');
    btn.textContent = t.title;
    btn.onclick = () => { activeId = t.id; render(); };
    threadListEl.appendChild(btn);
  });

  messagesEl.innerHTML = '';
  (active?.messages || []).forEach((m) => {
    const div = document.createElement('div');
    div.className = 'msg ' + m.role;
    div.textContent = m.content;
    messagesEl.appendChild(div);
  });
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

formEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = inputEl.value.trim();
  if (!text) return;

  if (!getActiveThread()) createThread();
  const thread = getActiveThread();
  if (thread.messages.length === 0) thread.title = text.slice(0, 40);

  thread.messages.push({ role: 'user', content: text });
  const assistantMsg = { role: 'assistant', content: '' };
  thread.messages.push(assistantMsg);
  inputEl.value = '';
  saveThreads();
  render();

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: thread.messages.slice(0, -1),
      personalization: { toneStyle: 'Warm & Collaborative', interests: userInterests }
    })
  });

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const lines = decoder.decode(value).split('\\n');
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const evt = JSON.parse(line.slice(6));
      if (evt.type === 'token') {
        assistantMsg.content += evt.token;
        render();
      }
    }
  }
  saveThreads();
});

document.getElementById('newChatBtn').onclick = createThread;
document.getElementById('themeToggleBtn').onclick = () => {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
};

if (localStorage.getItem(THEME_KEY) === 'dark') {
  document.documentElement.classList.add('dark');
}
render();`,
  },
  {
    filename: 'server.js',
    language: 'javascript',
    role: 'Express backend proxy connecting your frontend to your custom Python model server',
    content: `import 'dotenv/config';
import express from 'express';

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static('.'));

const MODEL_URL = process.env.CUSTOM_MODEL_URL || 'http://127.0.0.1:8000/generate';

app.post('/api/chat', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');

  try {
    const upstream = await fetch(MODEL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.CUSTOM_MODEL_API_KEY
          ? { Authorization: 'Bearer ' + process.env.CUSTOM_MODEL_API_KEY }
          : {})
      },
      body: JSON.stringify(req.body)
    });

    const data = await upstream.json();
    const tokens = (data.reply || '').split(/(\\s+)/);
    for (const token of tokens) {
      res.write('data: ' + JSON.stringify({ type: 'token', token }) + '\\n\\n');
    }
    res.write('data: ' + JSON.stringify({ type: 'done' }) + '\\n\\n');
  } catch (err) {
    res.write('data: ' + JSON.stringify({ type: 'error', error: err.message }) + '\\n\\n');
  } finally {
    res.end();
  }
});

app.listen(3000, () => console.log('AI website running on http://localhost:3000'));`,
  },
  {
    filename: 'model_server.py',
    language: 'python',
    role: 'FastAPI inference server wrapping your own trained PyTorch weights',
    content: `from fastapi import FastAPI
from pydantic import BaseModel
import torch

app = FastAPI()

# Load your own trained checkpoint (from train_model.py)
checkpoint = torch.load("model_weights.pt", map_location="cpu")
stoi = checkpoint["stoi"]
itos = checkpoint["itos"]

class ChatRequest(BaseModel):
    messages: list[dict]
    personalization: dict = {}
    temperature: float = 0.7
    max_tokens: int = 160

@app.post("/generate")
def generate(req: ChatRequest):
    last_prompt = req.messages[-1]["content"] if req.messages else ""
    interests = ", ".join(req.personalization.get("interests", []))
    tone = req.personalization.get("toneStyle", "Warm & Collaborative")

    # Replace this stub call with your model.generate(...) forward pass:
    # idx = torch.tensor([[stoi.get(c, 0) for c in last_prompt]], dtype=torch.long)
    # out_ids = model.generate(idx, max_new_tokens=req.max_tokens)
    reply = f"[{tone}] Custom model response for '{last_prompt}' (interests: {interests})"
    return {"reply": reply}`,
  },
  {
    filename: 'train_model.py',
    language: 'python',
    role: 'From-scratch PyTorch causal transformer trainer (no pre-trained external weights)',
    content: `import torch
import torch.nn as nn
from torch.nn import functional as F

# 1. Load your own text corpus
text = open("corpus.txt", "r", encoding="utf-8").read()
chars = sorted(list(set(text)))
vocab_size = len(chars)
stoi = {ch: i for i, ch in enumerate(chars)}
itos = {i: ch for i, ch in enumerate(chars)}
data = torch.tensor([stoi[c] for c in text], dtype=torch.long)

# 2. Define a minimal Transformer decoder from scratch
class CustomNanoLM(nn.Module):
    def __init__(self, vocab_size, n_embd=128, n_head=4, block_size=128):
        super().__init__()
        self.token_emb = nn.Embedding(vocab_size, n_embd)
        self.pos_emb = nn.Embedding(block_size, n_embd)
        layer = nn.TransformerEncoderLayer(d_model=n_embd, nhead=n_head, batch_first=True)
        self.blocks = nn.TransformerEncoder(layer, num_layers=3)
        self.head = nn.Linear(n_embd, vocab_size)
        self.block_size = block_size

    def forward(self, idx, targets=None):
        B, T = idx.shape
        pos = torch.arange(T, device=idx.device)
        x = self.token_emb(idx) + self.pos_emb(pos)
        mask = nn.Transformer.generate_square_subsequent_mask(T, device=idx.device)
        x = self.blocks(x, mask=mask, is_causal=True)
        logits = self.head(x)
        loss = F.cross_entropy(logits.view(-1, logits.size(-1)), targets.view(-1)) if targets is not None else None
        return logits, loss

model = CustomNanoLM(vocab_size)
optimizer = torch.optim.AdamW(model.parameters(), lr=3e-3)

for step in range(400):
    ix = torch.randint(len(data) - 129, (16,))
    xb = torch.stack([data[i:i+128] for i in ix])
    yb = torch.stack([data[i+1:i+129] for i in ix])
    _, loss = model(xb, yb)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

torch.save({"model": model.state_dict(), "stoi": stoi, "itos": itos}, "model_weights.pt")
print("Saved custom weights to model_weights.pt")`,
  },
];
